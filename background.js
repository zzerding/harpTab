// ABOUTME: Background service worker for TabBro tab management features
// ABOUTME: Handles tab suspension, deduplication, limiting, reminders, auto-refresh, and auto-close

// ============================================================================
// SETTINGS AND STATE
// ============================================================================
let tabBroSettings = {
  // Tab Suspender
  suspendEnabled: true,
  suspendAfterMinutes: 30,
  suspendExcludedUrls: [],

  // DeDuplicator
  deduplicateEnabled: true,
  deduplicateAction: 'close', // 'close' or 'focus'

  // Tab Limiter
  tabLimitEnabled: false,
  maxTabs: 20,

  // Auto-Close
  autoCloseEnabled: false,
  autoCloseMainTabMinutes: 10,
  autoCloseSecondaryTabMinutes: 1,

  // AutoRefresh
  autoRefreshRules: [], // [{url: string, intervalMinutes: number}]

  // Smart Reminders
  reminders: [], // [{url: string, timestamp: number, message: string}]
};

// Tab state tracking
let tabStates = {}; // {tabId: {lastActive: timestamp, isPinned: bool, url: string}}

// ============================================================================
// INITIALIZATION
// ============================================================================
chrome.runtime.onInstalled.addListener(async () => {
  console.log('TabBro background worker installed');

  // Load settings
  const result = await chrome.storage.sync.get(['tabBroSettings']);
  if (result.tabBroSettings) {
    tabBroSettings = { ...tabBroSettings, ...result.tabBroSettings };
  }

  // Initialize tab states
  await initializeTabStates();

  // Set up periodic checks
  chrome.alarms.create('tabManagement', { periodInMinutes: 1 });
  chrome.alarms.create('reminderCheck', { periodInMinutes: 1 });
});

// ============================================================================
// TAB STATE TRACKING
// ============================================================================
async function initializeTabStates() {
  const tabs = await chrome.tabs.query({});
  tabs.forEach(tab => {
    tabStates[tab.id] = {
      lastActive: Date.now(),
      isPinned: tab.pinned,
      url: tab.url,
      isMain: tab.active,
    };
  });
}

// Track tab activation
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const tab = await chrome.tabs.get(activeInfo.tabId);

  if (tabStates[activeInfo.tabId]) {
    tabStates[activeInfo.tabId].lastActive = Date.now();
    tabStates[activeInfo.tabId].isMain = true;
  } else {
    tabStates[activeInfo.tabId] = {
      lastActive: Date.now(),
      isPinned: tab.pinned,
      url: tab.url,
      isMain: true,
    };
  }

  // Mark previous tabs as secondary
  Object.keys(tabStates).forEach(id => {
    if (parseInt(id) !== activeInfo.tabId) {
      tabStates[id].isMain = false;
    }
  });
});

// Track tab creation
chrome.tabs.onCreated.addListener(async (tab) => {
  tabStates[tab.id] = {
    lastActive: Date.now(),
    isPinned: tab.pinned,
    url: tab.url,
    isMain: tab.active,
  };

  // Check for duplicates
  if (tabBroSettings.deduplicateEnabled) {
    await checkForDuplicates(tab);
  }

  // Check tab limit
  if (tabBroSettings.tabLimitEnabled) {
    await enforceTabLimit();
  }
});

// Track tab updates
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    if (tabStates[tabId]) {
      tabStates[tabId].url = changeInfo.url;
      tabStates[tabId].lastActive = Date.now();
    }

    // Check for duplicates on URL change
    if (tabBroSettings.deduplicateEnabled) {
      await checkForDuplicates(tab);
    }

    // Check for auto-refresh rules
    checkAutoRefresh(tabId, changeInfo.url);
  }

  if (changeInfo.pinned !== undefined && tabStates[tabId]) {
    tabStates[tabId].isPinned = changeInfo.pinned;
  }
});

// Track tab removal
chrome.tabs.onRemoved.addListener((tabId) => {
  delete tabStates[tabId];
});

// ============================================================================
// TAB SUSPENDER
// ============================================================================
async function checkAndSuspendIdleTabs() {
  if (!tabBroSettings.suspendEnabled) return;

  const now = Date.now();
  const suspendThreshold = tabBroSettings.suspendAfterMinutes * 60 * 1000;
  const tabs = await chrome.tabs.query({});

  for (const tab of tabs) {
    const state = tabStates[tab.id];
    if (!state) continue;

    // Skip if already discarded, pinned, active, or on excluded URL
    if (tab.discarded || tab.pinned || tab.active) continue;
    if (tabBroSettings.suspendExcludedUrls.some(url => tab.url?.includes(url))) continue;

    // Skip special Chrome URLs
    if (tab.url?.startsWith('chrome://') || tab.url?.startsWith('chrome-extension://')) continue;

    // Skip audio playing tabs
    if (tab.audible) continue;

    const idleTime = now - state.lastActive;
    if (idleTime > suspendThreshold) {
      await suspendTab(tab.id);
    }
  }
}

async function suspendTab(tabId) {
  try {
    await chrome.tabs.discard(tabId);
    console.log(`Discarded tab ${tabId}`);
    return true;
  } catch (error) {
    console.error(`Failed to discard tab ${tabId}:`, error);
    return false;
  }
}

// ============================================================================
// DEDUPLICATOR
// ============================================================================
async function checkForDuplicates(newTab) {
  if (!newTab.url) return;

  const tabs = await chrome.tabs.query({});
  const duplicates = tabs.filter(tab =>
    tab.id !== newTab.id &&
    tab.url === newTab.url &&
    !tab.pinned // Don't close pinned tabs
  );

  if (duplicates.length > 0) {
    if (tabBroSettings.deduplicateAction === 'close') {
      // Close the new duplicate tab
      await chrome.tabs.remove(newTab.id);
      // Focus the existing tab
      await chrome.tabs.update(duplicates[0].id, { active: true });
      console.log(`Closed duplicate tab: ${newTab.url}`);
    } else if (tabBroSettings.deduplicateAction === 'focus') {
      // Just focus the existing tab
      await chrome.tabs.update(duplicates[0].id, { active: true });
    }
  }
}

// Message handler to find all duplicates manually
async function findAllDuplicates() {
  const tabs = await chrome.tabs.query({});
  const urlMap = new Map();
  const duplicates = [];

  tabs.forEach(tab => {
    if (!tab.url) return;
    if (urlMap.has(tab.url)) {
      duplicates.push({
        url: tab.url,
        tabs: [...urlMap.get(tab.url), tab.id]
      });
      urlMap.get(tab.url).push(tab.id);
    } else {
      urlMap.set(tab.url, [tab.id]);
    }
  });

  return duplicates.filter(d => d.tabs.length > 1);
}

// ============================================================================
// TAB LIMITER
// ============================================================================
async function enforceTabLimit() {
  if (!tabBroSettings.tabLimitEnabled) return;

  const tabs = await chrome.tabs.query({});
  const nonPinnedTabs = tabs.filter(tab => !tab.pinned);

  if (nonPinnedTabs.length > tabBroSettings.maxTabs) {
    // Find oldest non-active tab
    // Also filter out audible tabs as they often cannot be discarded
    const sortedTabs = nonPinnedTabs
      .filter(tab => !tab.active && !tab.audible)
      .sort((a, b) => {
        const stateA = tabStates[a.id];
        const stateB = tabStates[b.id];
        return (stateA?.lastActive || 0) - (stateB?.lastActive || 0);
      });

    // Try to suspend/close tabs starting from the oldest until one succeeds
    for (const oldestTab of sortedTabs) {
      let success = false;
      if (tabBroSettings.suspendEnabled) {
        // Try to suspend
        success = await suspendTab(oldestTab.id);
      } else {
        // Try to close
        try {
          await chrome.tabs.remove(oldestTab.id);
          success = true;
        } catch (e) {
          console.error(`Failed to close tab ${oldestTab.id}:`, e);
        }
      }

      if (success) {
        console.log(`Tab limit enforced: suspended/closed tab ${oldestTab.id}`);
        break; // Stop after successfully handling one tab
      } else {
        console.log(`Could not enforce limit on tab ${oldestTab.id}, trying next oldest...`);
      }
    }
  }
}

// ============================================================================
// AUTO-CLOSE IDLE TABS
// ============================================================================
async function autoCloseIdleTabs() {
  if (!tabBroSettings.autoCloseEnabled) return;

  const now = Date.now();
  const tabs = await chrome.tabs.query({});

  for (const tab of tabs) {
    const state = tabStates[tab.id];
    if (!state) continue;

    // Skip pinned and active tabs
    if (tab.pinned || tab.active) continue;

    // Skip special Chrome URLs
    if (tab.url?.startsWith('chrome://') || tab.url?.startsWith('chrome-extension://')) continue;

    const idleTime = now - state.lastActive;
    const isMainTab = state.isMain;

    const mainThreshold = tabBroSettings.autoCloseMainTabMinutes * 60 * 1000;
    const secondaryThreshold = tabBroSettings.autoCloseSecondaryTabMinutes * 60 * 1000;

    if (isMainTab && idleTime > mainThreshold) {
      await chrome.tabs.remove(tab.id);
      console.log(`Auto-closed main tab ${tab.id} after ${tabBroSettings.autoCloseMainTabMinutes} minutes`);
    } else if (!isMainTab && idleTime > secondaryThreshold) {
      await chrome.tabs.remove(tab.id);
      console.log(`Auto-closed secondary tab ${tab.id} after ${tabBroSettings.autoCloseSecondaryTabMinutes} minutes`);
    }
  }
}

// ============================================================================
// AUTO-REFRESH
// ============================================================================
function checkAutoRefresh(tabId, url) {
  // Remove existing alarms for this tab
  chrome.alarms.clear(`autorefresh_${tabId}`);

  // Check if URL matches any refresh rules
  const matchingRule = tabBroSettings.autoRefreshRules.find(rule =>
    url.includes(rule.url)
  );

  if (matchingRule) {
    chrome.alarms.create(`autorefresh_${tabId}`, {
      periodInMinutes: matchingRule.intervalMinutes
    });
    console.log(`Auto-refresh enabled for tab ${tabId}: every ${matchingRule.intervalMinutes} minutes`);
  }
}

// Handle auto-refresh alarms
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name.startsWith('autorefresh_')) {
    const tabId = parseInt(alarm.name.split('_')[1]);
    try {
      await chrome.tabs.reload(tabId);
      console.log(`Auto-refreshed tab ${tabId}`);
    } catch (error) {
      // Tab no longer exists, clear the alarm
      chrome.alarms.clear(alarm.name);
    }
  } else if (alarm.name === 'tabManagement') {
    // Run periodic tab management tasks
    await checkAndSuspendIdleTabs();
    await autoCloseIdleTabs();
  } else if (alarm.name === 'reminderCheck') {
    await checkReminders();
  }
});

// ============================================================================
// SMART REMINDERS
// ============================================================================
async function checkReminders() {
  const now = Date.now();
  const activeReminders = tabBroSettings.reminders.filter(r => r.timestamp <= now);

  for (const reminder of activeReminders) {
    // Show notification
    await chrome.notifications.create({
      type: 'basic',
      iconUrl: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="50" font-size="50">⏰</text></svg>',
      title: 'Tab Reminder',
      message: reminder.message || `Time to check: ${reminder.url}`,
      priority: 2
    });

    // Remove the reminder
    tabBroSettings.reminders = tabBroSettings.reminders.filter(r => r !== reminder);
  }

  // Save updated reminders
  await chrome.storage.sync.set({ tabBroSettings });
}

// ============================================================================
// ONE-CLICK ACTIONS
// ============================================================================
// Reopen last closed tab
async function reopenLastClosedTab() {
  const sessions = await chrome.sessions.getRecentlyClosed({ maxResults: 1 });
  if (sessions.length > 0) {
    const session = sessions[0];
    if (session.tab) {
      await chrome.sessions.restore(session.tab.sessionId);
    } else if (session.window) {
      await chrome.sessions.restore(session.window.sessionId);
    }
  }
}

// Get frequently visited sites
async function getFrequentSites(limit = 10) {
  const history = await chrome.history.search({
    text: '',
    maxResults: 1000,
    startTime: Date.now() - (30 * 24 * 60 * 60 * 1000) // Last 30 days
  });

  // Count visits by hostname
  const hostCounts = {};
  history.forEach(item => {
    try {
      const host = new URL(item.url).hostname;
      hostCounts[host] = (hostCounts[host] || 0) + item.visitCount;
    } catch (e) {
      // Invalid URL
    }
  });

  // Sort and return top sites
  return Object.entries(hostCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([host, count]) => ({ host, count }));
}

// Suspend all heavy tabs (placeholder - would need actual memory/CPU detection)
async function suspendHeavyTabs() {
  const tabs = await chrome.tabs.query({});
  // For now, suspend tabs that have been idle for more than 5 minutes
  const now = Date.now();
  const threshold = 5 * 60 * 1000;

  for (const tab of tabs) {
    const state = tabStates[tab.id];
    if (!state || tab.pinned || tab.active) continue;

    const idleTime = now - state.lastActive;
    if (idleTime > threshold && !tab.discarded) {
      await suspendTab(tab.id);
    }
  }
}

// ============================================================================
// MESSAGE HANDLER
// ============================================================================
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  (async () => {
    try {
      switch (request.action) {
        case 'getSettings':
          sendResponse({ settings: tabBroSettings });
          break;

        case 'updateSettings':
          tabBroSettings = { ...tabBroSettings, ...request.settings };
          await chrome.storage.sync.set({ tabBroSettings });
          sendResponse({ success: true });
          break;

        case 'getTabStats':
          const tabs = await chrome.tabs.query({});
          const stats = {
            totalTabs: tabs.length,
            suspendedTabs: tabs.filter(t => t.discarded).length,
            pinnedTabs: tabs.filter(t => t.pinned).length,
          };
          sendResponse(stats);
          break;

        case 'findDuplicates':
          const duplicates = await findAllDuplicates();
          sendResponse({ duplicates });
          break;

        case 'closeDuplicates':
          const dups = await findAllDuplicates();
          for (const dup of dups) {
            // Keep the first tab, close the rest
            const toClose = dup.tabs.slice(1);
            await chrome.tabs.remove(toClose);
          }
          sendResponse({ success: true, closed: dups.reduce((sum, d) => sum + d.tabs.length - 1, 0) });
          break;

        case 'reopenLastClosed':
          await reopenLastClosedTab();
          sendResponse({ success: true });
          break;

        case 'getFrequentSites':
          const sites = await getFrequentSites(request.limit || 10);
          sendResponse({ sites });
          break;

        case 'suspendAllHeavy':
          await suspendHeavyTabs();
          sendResponse({ success: true });
          break;

        case 'unsuspendAll':
          // For native discard, "unsuspend" just means reloading the tabs
          // But usually users just click them. We can force reload if really needed,
          // but reloading all discarded tabs at once is a bad idea (performance storm).
          // We'll just return success as this concept doesn't map 1:1 anymore.
          // Or we could actually reload them? Let's reload them to be safe if user explicitly asked.
          const discardedTabs = await chrome.tabs.query({ discarded: true });
          for (const tab of discardedTabs) {
            await chrome.tabs.reload(tab.id);
          }
          sendResponse({ success: true, restored: discardedTabs.length });
          break;

        case 'addReminder':
          tabBroSettings.reminders.push(request.reminder);
          await chrome.storage.sync.set({ tabBroSettings });
          sendResponse({ success: true });
          break;

        case 'addAutoRefreshRule':
          tabBroSettings.autoRefreshRules.push(request.rule);
          await chrome.storage.sync.set({ tabBroSettings });
          sendResponse({ success: true });
          break;

        default:
          sendResponse({ error: 'Unknown action' });
      }
    } catch (error) {
      console.error('Message handler error:', error);
      sendResponse({ error: error.message });
    }
  })();

  return true; // Keep message channel open for async response
});

// ============================================================================
// CONTEXT MENU (OPTIONAL)
// ============================================================================
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'suspendTab',
    title: 'Suspend This Tab',
    contexts: ['page']
  });

  chrome.contextMenus.create({
    id: 'pinTab',
    title: 'Pin/Unpin Tab',
    contexts: ['page']
  });

  chrome.contextMenus.create({
    id: 'addBookmark',
    title: 'Add to Quick Bookmarks',
    contexts: ['page']
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'suspendTab') {
    await suspendTab(tab.id);
  } else if (info.menuItemId === 'pinTab') {
    await chrome.tabs.update(tab.id, { pinned: !tab.pinned });
  } else if (info.menuItemId === 'addBookmark') {
    addToCustomBookmarks(tab);
  }
});

// ============================================================================
// QUICK BOOKMARK
// ============================================================================
// Valid 1x1 transparent PNG for reliability
const NOTIFICATION_ICON = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

async function addToCustomBookmarks(tab) {
  if (!tab.url || !tab.title) return;

  // Get existing bookmarks
  const result = await chrome.storage.sync.get(['customBookmarks']);
  let customBookmarks = result.customBookmarks || [];

  // Check limit
  if (customBookmarks.length >= 10) {
    chrome.notifications.create('bookmark-limit-' + Date.now(), {
      type: 'basic',
      iconUrl: NOTIFICATION_ICON,
      title: 'Harp Tab',
      message: 'Custom bookmarks limit reached (max 10).',
    });
    return;
  }

  // Check duplicates
  const exists = customBookmarks.some(b => b.url === tab.url);
  if (exists) {
    chrome.notifications.create('bookmark-duplicate-' + Date.now(), {
      type: 'basic',
      iconUrl: NOTIFICATION_ICON,
      title: 'Harp Tab',
      message: 'This page is already bookmarked.',
    });
    return;
  }

  // Add bookmark
  customBookmarks.push({
    id: generateId(),
    name: tab.title,
    url: tab.url
  });

  await chrome.storage.sync.set({ customBookmarks });

  // Notify success
  chrome.notifications.create('bookmark-success-' + Date.now(), {
    type: 'basic',
    iconUrl: NOTIFICATION_ICON,
    title: 'Harp Tab',
    message: 'Bookmark added successfully!',
  });
}

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  addToCustomBookmarks(tab);
});

console.log('TabBro background service worker loaded');
