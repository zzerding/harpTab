// ABOUTME: Main JavaScript for new tab page functionality
// ABOUTME: Handles bookmarks CRUD, search, clock updates, todos, and widgets using chrome.storage API

// ============================================================================
// SVG ICONS (Lucide Icons)
// ============================================================================
const ICONS = {
  folder: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>',
  link: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  tabs: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h6v6H4z"/><path d="M14 4h6v6h-6z"/><path d="M4 14h6v6H4z"/><path d="M14 14h6v6h-6z"/></svg>',
  save: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
  archive: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>',
  globe: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  star: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  clock: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  fileText: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>',
  refresh: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>',
  x: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>',
  check: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  checkSquare: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  square: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/></svg>',
  edit: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
};

// ============================================================================
// TOAST NOTIFICATIONS
// ============================================================================
function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ============================================================================
// DATA STRUCTURES
// ============================================================================
// bookmarks: Array<{id: string, name: string, url: string, icon: string}>
// todos: Array<{id: string, text: string, completed: boolean}>
// settings: {wallpaper: string, searchEngine: string}
// tabBroSettings: {suspendEnabled: boolean, suspendAfterMinutes: number, ...}

// ============================================================================
// TAB MANAGEMENT
// ============================================================================
let tabBroSettings = {
  suspendEnabled: true,
  suspendAfterMinutes: 30,
  deduplicateEnabled: true,
  tabLimitEnabled: false,
  maxTabs: 20,
  autoCloseEnabled: false,
  autoCloseMainTabMinutes: 10,
  autoCloseSecondaryTabMinutes: 1,
};

async function loadTabBroSettings() {
  try {
    const response = await chrome.runtime.sendMessage({ action: 'getSettings' });
    if (response && response.settings) {
      tabBroSettings = { ...tabBroSettings, ...response.settings };
      populateTabBroSettings();
    }
  } catch (error) {
    console.error('Failed to load TabBro settings:', error);
  }
}

async function saveTabBroSettings() {
  try {
    await chrome.runtime.sendMessage({
      action: 'updateSettings',
      settings: tabBroSettings
    });
  } catch (error) {
    console.error('Failed to save TabBro settings:', error);
  }
}

function populateTabBroSettings() {
  document.getElementById('tab-suspend-enabled').checked = tabBroSettings.suspendEnabled;
  document.getElementById('suspend-after-minutes').value = tabBroSettings.suspendAfterMinutes;
  document.getElementById('deduplicate-enabled').checked = tabBroSettings.deduplicateEnabled;
  document.getElementById('tab-limit-enabled').checked = tabBroSettings.tabLimitEnabled;
  document.getElementById('max-tabs').value = tabBroSettings.maxTabs;
  document.getElementById('auto-close-enabled').checked = tabBroSettings.autoCloseEnabled;
  document.getElementById('auto-close-main').value = tabBroSettings.autoCloseMainTabMinutes;
  document.getElementById('auto-close-secondary').value = tabBroSettings.autoCloseSecondaryTabMinutes;
}

async function updateTabStats() {
  try {
    const response = await chrome.runtime.sendMessage({ action: 'getTabStats' });
    if (response) {
      document.getElementById('total-tabs').textContent = response.totalTabs || 0;
      document.getElementById('suspended-tabs').textContent = response.suspendedTabs || 0;
    }
  } catch (error) {
    console.error('Failed to update tab stats:', error);
  }
}

// Update stats every 5 seconds
setInterval(updateTabStats, 5000);

// Tab action buttons
document.getElementById('find-duplicates-btn').addEventListener('click', async () => {
  try {
    const response = await chrome.runtime.sendMessage({ action: 'findDuplicates' });
    if (response && response.duplicates && response.duplicates.length > 0) {
      const message = `Found ${response.duplicates.length} duplicate URL(s). Close them?`;
      if (confirm(message)) {
        const closeResponse = await chrome.runtime.sendMessage({ action: 'closeDuplicates' });
        showToast(`Closed ${closeResponse.closed} duplicate tabs`, 'success');
        updateTabStats();
      }
    } else {
      showToast('No duplicate tabs found!', 'info');
    }
  } catch (error) {
    console.error('Find duplicates error:', error);
    showToast('Failed to find duplicates', 'error');
  }
});

document.getElementById('suspend-heavy-btn').addEventListener('click', async () => {
  try {
    await chrome.runtime.sendMessage({ action: 'suspendAllHeavy' });
    showToast('Heavy tabs suspended', 'success');
    updateTabStats();
  } catch (error) {
    console.error('Suspend heavy tabs error:', error);
    showToast('Failed to suspend tabs', 'error');
  }
});

document.getElementById('reopen-closed-btn').addEventListener('click', async () => {
  try {
    await chrome.runtime.sendMessage({ action: 'reopenLastClosed' });
    showToast('Last closed tab reopened', 'success');
  } catch (error) {
    console.error('Reopen closed tab error:', error);
    showToast('Failed to reopen last closed tab', 'error');
  }
});

// ============================================================================
// CLOCK
// ============================================================================
let lastClockMinute = -1;

function updateClock() {
  const now = new Date();
  const currentMinute = now.getMinutes();
  
  // Only update DOM if minute has changed
  if (currentMinute !== lastClockMinute) {
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(currentMinute).padStart(2, '0');
    document.getElementById('clock').textContent = `${hours}:${minutes}`;
    lastClockMinute = currentMinute;
  }
}

updateClock();
// Check every 5 seconds instead of every second (sufficient for minute precision)
setInterval(updateClock, 5000);

// ============================================================================
// SEARCH
// ============================================================================
// Settings will be loaded before search is used
let settings = {
  searchEngine: 'google',
  weatherLocation: '',
  weatherApiKey: '', // User's own OpenWeatherMap API key
  showWeather: true,
  showTodos: true,
  showNotes: true,
  customSearchEngines: [], // [{name, keyword, urlTemplate}]
};

const searchEngines = {
  google: 'https://www.google.com/search?q=',
  bing: 'https://www.bing.com/search?q=',
  duckduckgo: 'https://duckduckgo.com/?q=',
};

// Search suggestions state
let searchSuggestions = [];
let selectedSuggestionIndex = -1;
let suggestionsCache = new Map(); // Cache for performance

const searchInput = document.getElementById('search-input');
const searchForm = document.getElementById('search-form');

// Create suggestions dropdown
const suggestionsDropdown = document.createElement('div');
suggestionsDropdown.id = 'search-suggestions';
suggestionsDropdown.className = 'search-suggestions';
searchForm.appendChild(suggestionsDropdown);

// Calculate relevance score for sorting
function calculateRelevance(item, query) {
  const lowerQuery = query.toLowerCase();
  const title = (item.title || '').toLowerCase();
  const url = (item.url || '').toLowerCase();

  let score = 0;

  // Exact domain match gets highest priority
  try {
    const domain = new URL(item.url).hostname.replace('www.', '');
    if (domain === lowerQuery || domain.startsWith(lowerQuery + '.')) {
      score += 1000;
    }
  } catch (e) { }

  // URL starts with query
  if (url.startsWith('https://' + lowerQuery) || url.startsWith('http://' + lowerQuery)) {
    score += 500;
  }

  // Title starts with query
  if (title.startsWith(lowerQuery)) {
    score += 300;
  }

  // URL contains query
  if (url.includes(lowerQuery)) {
    score += 100;
  }

  // Title contains query
  if (title.includes(lowerQuery)) {
    score += 50;
  }

  // Boost for visit count (history items)
  if (item.visitCount) {
    score += Math.min(item.visitCount, 100);
  }

  // Boost for recent visits (last 7 days)
  if (item.lastVisitTime) {
    const daysSinceVisit = (Date.now() - item.lastVisitTime) / (24 * 60 * 60 * 1000);
    if (daysSinceVisit < 7) {
      score += 20;
    }
  }

  // Boost for bookmarks
  if (item.type === 'bookmark') {
    score += 30;
  }

  // Boost for open tabs
  if (item.type === 'tab') {
    score += 40;
  }

  return score;
}

// Get search suggestions from bookmarks and history
async function getSearchSuggestions(query) {
  if (!query || query.length < 1) {
    return [];
  }

  // Check cache
  const cacheKey = query.toLowerCase();
  if (suggestionsCache.has(cacheKey)) {
    return suggestionsCache.get(cacheKey);
  }

  const suggestions = [];
  const lowerQuery = query.toLowerCase();

  // Get from bookmarks
  const matchingBookmarks = bookmarks
    .filter(b =>
      b.name.toLowerCase().includes(lowerQuery) ||
      b.url.toLowerCase().includes(lowerQuery)
    )
    .map(b => ({
      type: 'bookmark',
      title: b.name,
      url: b.url,
      icon: getFaviconUrl(b.url),
      visitCount: 10 // Bookmarks get virtual visit count
    }));

  suggestions.push(...matchingBookmarks);

  // Get from Chrome history
  try {
    const historyItems = await chrome.history.search({
      text: query,
      maxResults: 20,
      startTime: Date.now() - (90 * 24 * 60 * 60 * 1000) // Last 90 days
    });

    historyItems.forEach(item => {
      if (!suggestions.find(s => s.url === item.url)) {
        suggestions.push({
          type: 'history',
          title: item.title || item.url,
          url: item.url,
          icon: getFaviconUrl(item.url),
          visitCount: item.visitCount || 0,
          lastVisitTime: item.lastVisitTime
        });
      }
    });
  } catch (error) {
    console.error('History search error:', error);
  }

  // Get from open tabs
  try {
    const tabs = await chrome.tabs.query({});
    const matchingTabs = tabs.filter(tab =>
      (tab.title?.toLowerCase().includes(lowerQuery) ||
        tab.url?.toLowerCase().includes(lowerQuery)) &&
      !suggestions.find(s => s.url === tab.url)
    );

    matchingTabs.forEach(tab => {
      suggestions.push({
        type: 'tab',
        title: tab.title || tab.url,
        url: tab.url,
        icon: getFaviconUrl(tab.url),
        visitCount: 15 // Open tabs get high priority
      });
    });
  } catch (error) {
    console.error('Tabs search error:', error);
  }

  // Sort by relevance
  const sorted = suggestions
    .map(item => ({
      ...item,
      relevance: calculateRelevance(item, query)
    }))
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 8);

  // Cache the result
  suggestionsCache.set(cacheKey, sorted);

  // Limit cache size
  if (suggestionsCache.size > 100) {
    const firstKey = suggestionsCache.keys().next().value;
    suggestionsCache.delete(firstKey);
  }

  return sorted;
}

// Get inline suggestion for input preview
function getInlineSuggestion(query) {
  if (!searchSuggestions.length || !query) return '';

  const firstSuggestion = searchSuggestions[0];
  const lowerQuery = query.toLowerCase();

  // Try to match URL domain
  try {
    const url = new URL(firstSuggestion.url);
    let domain = url.hostname.replace('www.', '');

    // If query matches start of domain, suggest the rest
    if (domain.toLowerCase().startsWith(lowerQuery)) {
      return domain.substring(query.length);
    }

    // Try with full URL path
    const fullUrl = url.hostname + url.pathname;
    if (fullUrl.toLowerCase().startsWith(lowerQuery)) {
      return fullUrl.substring(query.length);
    }
  } catch (e) { }

  return '';
}

// Update input preview
function updateInputPreview(query) {
  const preview = getInlineSuggestion(query);

  // Remove old preview span
  const oldPreview = searchInput.parentElement.querySelector('.input-preview');
  if (oldPreview) {
    oldPreview.remove();
  }

  if (preview) {
    const previewSpan = document.createElement('span');
    previewSpan.className = 'input-preview';
    previewSpan.textContent = preview;

    // Position it absolutely after the input
    const inputRect = searchInput.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    context.font = getComputedStyle(searchInput).font;
    const textWidth = context.measureText(query).width;

    previewSpan.style.left = `${24 + textWidth}px`; // 24px is input padding
    searchInput.parentElement.appendChild(previewSpan);
  }
}

// Render suggestions dropdown
function renderSuggestions(suggestions) {
  if (suggestions.length === 0) {
    suggestionsDropdown.style.display = 'none';
    return;
  }

  suggestionsDropdown.innerHTML = '';
  suggestions.forEach((suggestion, index) => {
    const item = document.createElement('div');
    item.className = 'suggestion-item';
    if (index === selectedSuggestionIndex) {
      item.classList.add('selected');
    }

    const icon = document.createElement('img');
    icon.className = 'suggestion-icon';
    icon.src = suggestion.icon || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="%23ccc"/></svg>';
    icon.onerror = () => {
      icon.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="%23ccc"/></svg>';
    };

    const content = document.createElement('div');
    content.className = 'suggestion-content';

    const title = document.createElement('div');
    title.className = 'suggestion-title';
    title.textContent = suggestion.title;

    const url = document.createElement('div');
    url.className = 'suggestion-url';

    // Show clean URL
    try {
      const urlObj = new URL(suggestion.url);
      url.textContent = urlObj.hostname.replace('www.', '') + urlObj.pathname;
    } catch (e) {
      url.textContent = suggestion.url;
    }

    const typeLabel = document.createElement('span');
    typeLabel.className = 'suggestion-type';
    const typeIcons = {
      bookmark: ICONS.star,
      history: ICONS.clock,
      tab: ICONS.fileText
    };
    typeLabel.innerHTML = typeIcons[suggestion.type] || '';

    // Add visit count badge for high-traffic sites
    if (suggestion.visitCount && suggestion.visitCount > 10) {
      const badge = document.createElement('span');
      badge.className = 'visit-badge';
      badge.textContent = `${Math.min(suggestion.visitCount, 99)}`;
      typeLabel.appendChild(badge);
    }

    content.appendChild(title);
    content.appendChild(url);
    item.appendChild(icon);
    item.appendChild(content);
    item.appendChild(typeLabel);

    item.addEventListener('click', () => {
      window.location.href = suggestion.url;
    });

    suggestionsDropdown.appendChild(item);
  });

  suggestionsDropdown.style.display = 'block';
}

// Handle search input with instant response
let searchDebounceTimer;
let lastQuery = '';

searchInput.addEventListener('input', async (e) => {
  const query = e.target.value.trim();

  // Clear preview on empty
  if (!query) {
    suggestionsDropdown.style.display = 'none';
    updateInputPreview('');
    lastQuery = '';
    return;
  }

  // Don't re-search same query
  if (query === lastQuery) return;
  lastQuery = query;

  clearTimeout(searchDebounceTimer);
  selectedSuggestionIndex = -1;

  // Instant search for 1 character, slight delay for longer queries
  const delay = query.length === 1 ? 0 : 50;

  searchDebounceTimer = setTimeout(async () => {
    searchSuggestions = await getSearchSuggestions(query);
    renderSuggestions(searchSuggestions);
    updateInputPreview(query);
  }, delay);
});

// Handle keyboard navigation
searchInput.addEventListener('keydown', (e) => {
  // Tab key - accept inline suggestion
  if (e.key === 'Tab' && searchSuggestions.length > 0) {
    e.preventDefault();
    const preview = getInlineSuggestion(searchInput.value);
    if (preview) {
      searchInput.value += preview;
      lastQuery = searchInput.value;
      // Trigger new search
      searchInput.dispatchEvent(new Event('input'));
    }
    return;
  }

  if (suggestionsDropdown.style.display === 'none') return;

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    selectedSuggestionIndex = Math.min(
      selectedSuggestionIndex + 1,
      searchSuggestions.length - 1
    );
    renderSuggestions(searchSuggestions);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    selectedSuggestionIndex = Math.max(selectedSuggestionIndex - 1, -1);
    renderSuggestions(searchSuggestions);
  } else if (e.key === 'Escape') {
    suggestionsDropdown.style.display = 'none';
    selectedSuggestionIndex = -1;
    updateInputPreview('');
  }
});

// Handle form submit
searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const query = searchInput.value.trim();

  if (!query) return;

  // If a suggestion is selected, navigate to it
  if (selectedSuggestionIndex >= 0 && searchSuggestions[selectedSuggestionIndex]) {
    window.location.href = searchSuggestions[selectedSuggestionIndex].url;
    return;
  }

  // Check for custom search engine keyword
  const parts = query.split(' ');
  const keyword = parts[0].toLowerCase();

  // Check custom search engines
  const customEngine = settings.customSearchEngines.find(e => e.keyword === keyword);
  if (customEngine && parts.length > 1) {
    const searchTerm = parts.slice(1).join(' ');
    const url = customEngine.urlTemplate.replace('{query}', encodeURIComponent(searchTerm));
    window.location.href = url;
    return;
  }

  // If it looks like a URL, navigate directly
  if (query.includes('.') && !query.includes(' ')) {
    const url = query.startsWith('http') ? query : `https://${query}`;
    window.location.href = url;
  } else {
    // Otherwise, search using selected search engine
    const searchUrl = searchEngines[settings.searchEngine] || searchEngines.google;
    window.location.href = `${searchUrl}${encodeURIComponent(query)}`;
  }
});

// Hide suggestions when clicking outside
document.addEventListener('click', (e) => {
  if (!searchForm.contains(e.target)) {
    suggestionsDropdown.style.display = 'none';
  }
});

// BOOKMARKS
// ============================================================================
let topSites = []; // Top 10 most visited sites
let customBookmarks = []; // User's custom bookmarks
let topSitesCustomNames = {}; // Store custom names for top sites
let editingBookmark = null; // Track which bookmark is being edited

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

function getFaviconUrl(url) {
  try {
    const domain = new URL(url).origin;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
  } catch {
    return '';
  }
}

// Load top sites from Chrome API
function loadTopSites() {
  if (chrome.topSites) {
    chrome.topSites.get((sites) => {
      topSites = sites.slice(0, 10).map((site, index) => ({
        id: 'top-' + index,
        url: site.url,
        title: site.title,
        isTopSite: true
      }));
      renderTopSites();
    });
  }
}

// Load custom bookmarks from storage
function loadCustomBookmarks() {
  chrome.storage.sync.get(['customBookmarks', 'topSitesCustomNames'], (result) => {
    customBookmarks = result.customBookmarks || [];
    topSitesCustomNames = result.topSitesCustomNames || {};
    renderCustomBookmarks();
    renderTopSites(); // Re-render top sites with custom names
  });
}

// Save custom bookmarks to storage
function saveCustomBookmarks() {
  chrome.storage.sync.set({ customBookmarks });
}

// Save custom names for top sites
function saveTopSitesCustomNames() {
  chrome.storage.sync.set({ topSitesCustomNames });
}

// Render top sites row
function renderTopSites() {
  const grid = document.getElementById('top-sites-grid');
  grid.innerHTML = '';

  topSites.forEach((site) => {
    const item = createBookmarkElement(site, true);
    grid.appendChild(item);
  });

  // Fill empty slots if less than 10
  for (let i = topSites.length; i < 10; i++) {
    const placeholder = document.createElement('div');
    placeholder.className = 'bookmark-item bookmark-placeholder';
    placeholder.setAttribute('aria-hidden', 'true');
    grid.appendChild(placeholder);
  }
}

// Render custom bookmarks row
function renderCustomBookmarks() {
  const grid = document.getElementById('custom-bookmarks-grid');
  grid.innerHTML = '';

  customBookmarks.forEach((bookmark) => {
    const item = createBookmarkElement(bookmark, false);
    grid.appendChild(item);
  });

  // Fill empty slots if less than 10
  for (let i = customBookmarks.length; i < 10; i++) {
    const placeholder = document.createElement('div');
    placeholder.className = 'bookmark-item bookmark-placeholder';
    placeholder.setAttribute('aria-hidden', 'true');
    grid.appendChild(placeholder);
  }
}

// Create a bookmark element
function createBookmarkElement(bookmark, isTopSite) {
  const item = document.createElement('div');
  item.className = 'bookmark-item';
  item.setAttribute('role', 'listitem');

  const icon = document.createElement('div');
  icon.className = 'bookmark-icon';

  const faviconUrl = getFaviconUrl(bookmark.url);
  if (faviconUrl) {
    const img = document.createElement('img');
    img.src = faviconUrl;
    img.alt = '';
    img.width = 28;
    img.height = 28;
    // Fall back to initial letter on load error
    img.addEventListener('error', () => {
      icon.textContent = (bookmark.title || bookmark.name || '?').charAt(0).toUpperCase();
    });
    icon.appendChild(img);
  } else {
    icon.textContent = (bookmark.title || bookmark.name || '?').charAt(0).toUpperCase();
  }

  const name = document.createElement('div');
  name.className = 'bookmark-name';

  // Use custom name if available for top sites
  if (isTopSite && topSitesCustomNames[bookmark.url]) {
    name.textContent = topSitesCustomNames[bookmark.url];
  } else {
    name.textContent = bookmark.title || bookmark.name;
  }

  // Edit button
  const editBtn = document.createElement('button');
  editBtn.className = 'bookmark-edit';
  editBtn.innerHTML = ICONS.edit;
  editBtn.setAttribute('aria-label', 'Edit bookmark');
  editBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openEditModal(bookmark, isTopSite);
  });

  // Delete button
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'bookmark-delete';
  deleteBtn.innerHTML = ICONS.x;
  deleteBtn.setAttribute('aria-label', 'Delete bookmark');
  deleteBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isTopSite) {
      deleteTopSite(bookmark);
    } else {
      deleteCustomBookmark(bookmark.id);
    }
  });

  item.appendChild(editBtn);
  item.appendChild(deleteBtn);
  item.appendChild(icon);
  item.appendChild(name);

  item.addEventListener('click', () => {
    window.location.href = bookmark.url;
  });

  return item;
}

// Add a new custom bookmark
function addCustomBookmark(name, url) {
  if (customBookmarks.length >= 10) {
    showToast('Maximum 10 custom bookmarks allowed', 'warning');
    return;
  }

  const bookmark = {
    id: generateId(),
    name,
    url: url.startsWith('http') ? url : `https://${url}`,
  };

  customBookmarks.push(bookmark);
  saveCustomBookmarks();
  renderCustomBookmarks();
}

// Delete a custom bookmark
function deleteCustomBookmark(id) {
  customBookmarks = customBookmarks.filter(b => b.id !== id);
  saveCustomBookmarks();
  renderCustomBookmarks();
}

// Delete a top site (just hide it, will reload on refresh)
function deleteTopSite(site) {
  topSites = topSites.filter(s => s.url !== site.url);
  // Also remove custom name if exists
  if (topSitesCustomNames[site.url]) {
    delete topSitesCustomNames[site.url];
    saveTopSitesCustomNames();
  }
  renderTopSites();
}

// Open edit modal
function openEditModal(bookmark, isTopSite) {
  editingBookmark = { ...bookmark, isTopSite };

  const modal = document.getElementById('bookmark-modal');
  const modalTitle = modal.querySelector('h2');
  const nameInput = document.getElementById('bookmark-name');
  const urlInput = document.getElementById('bookmark-url');

  modalTitle.textContent = 'Edit Bookmark';

  if (isTopSite) {
    // For top sites, show custom name or original title
    nameInput.value = topSitesCustomNames[bookmark.url] || bookmark.title;
    urlInput.value = bookmark.url;
    urlInput.disabled = true; // Can't change URL of top sites
  } else {
    nameInput.value = bookmark.name;
    urlInput.value = bookmark.url;
    urlInput.disabled = false;
  }

  modal.classList.add('active');
  nameInput.focus();
}

// ============================================================================
// BOOKMARK MODAL
// ============================================================================
const modal = document.getElementById('bookmark-modal');
const addBtn = document.getElementById('add-bookmark-btn');
const closeBtn = document.querySelector('.close');
const bookmarkForm = document.getElementById('bookmark-form');


addBtn.addEventListener('click', () => {
  editingBookmark = null; // Clear editing state
  const modalTitle = modal.querySelector('h2');
  const urlInput = document.getElementById('bookmark-url');

  modalTitle.textContent = 'Add Bookmark';
  document.getElementById('bookmark-name').value = '';
  document.getElementById('bookmark-url').value = '';
  urlInput.disabled = false;

  modal.classList.add('active');
  document.getElementById('bookmark-name').focus();
});

closeBtn.addEventListener('click', () => {
  modal.classList.remove('active');
  editingBookmark = null;
});

window.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.classList.remove('active');
    editingBookmark = null;
  }
});

bookmarkForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('bookmark-name').value.trim();
  const url = document.getElementById('bookmark-url').value.trim();

  if (!name || !url) return;

  if (editingBookmark) {
    // Editing existing bookmark
    if (editingBookmark.isTopSite) {
      // Save custom name for top site
      topSitesCustomNames[editingBookmark.url] = name;
      saveTopSitesCustomNames();
      renderTopSites();
    } else {
      // Update custom bookmark
      const bookmark = customBookmarks.find(b => b.id === editingBookmark.id);
      if (bookmark) {
        bookmark.name = name;
        bookmark.url = url.startsWith('http') ? url : `https://${url}`;
        saveCustomBookmarks();
        renderCustomBookmarks();
      }
    }
    editingBookmark = null;
  } else {
    // Adding new bookmark
    addCustomBookmark(name, url);
  }

  modal.classList.remove('active');
});

// ============================================================================
// SETTINGS
// ============================================================================
const settingsModal = document.getElementById('settings-modal');
const settingsBtn = document.getElementById('settings-btn');
const settingsCloseBtn = document.getElementById('settings-close');
const saveSettingsBtn = document.getElementById('save-settings-btn');
const wallpaperInput = document.getElementById('wallpaper-input');
const resetWallpaperBtn = document.getElementById('reset-wallpaper-btn');

function loadSettings() {
  chrome.storage.sync.get(['settings'], (result) => {
    if (result.settings) {
      settings = { ...settings, ...result.settings };
    }
    applySettings();
    populateSettingsForm();
  });
}

function saveSettings() {
  chrome.storage.sync.set({ settings });
}

function populateSettingsForm() {
  document.getElementById('search-engine-select').value = settings.searchEngine;
  document.getElementById('weather-location').value = settings.weatherLocation;
  document.getElementById('weather-api-key').value = settings.weatherApiKey || '';
  document.getElementById('show-weather').checked = settings.showWeather;
  document.getElementById('show-todos').checked = settings.showTodos;
  document.getElementById('show-notes').checked = settings.showNotes;
  renderCustomEngines();
}

function renderCustomEngines() {
  const list = document.getElementById('custom-engines-list');
  list.innerHTML = '';

  if (settings.customSearchEngines.length === 0) {
    list.innerHTML = '<div style="font-size: 12px; opacity: 0.7; margin-bottom: 8px;">No custom engines yet</div>';
    return;
  }

  settings.customSearchEngines.forEach((engine, index) => {
    const item = document.createElement('div');
    item.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; margin-bottom: 6px; background: rgba(255,255,255,0.2); border-radius: 8px;';

    const info = document.createElement('div');
    info.style.flex = '1';
    info.innerHTML = `
      <div style="font-size: 13px; font-weight: 500;">${engine.name}</div>
      <div style="font-size: 11px; opacity: 0.8;">Keyword: ${engine.keyword}</div>
    `;

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '×';
    deleteBtn.style.cssText = 'background: rgba(255,0,0,0.7); border: none; border-radius: 4px; color: white; cursor: pointer; font-size: 16px; padding: 2px 8px;';
    deleteBtn.addEventListener('click', () => {
      settings.customSearchEngines.splice(index, 1);
      saveSettings();
      renderCustomEngines();
    });

    item.appendChild(info);
    item.appendChild(deleteBtn);
    list.appendChild(item);
  });
}

// Add custom search engine
document.getElementById('add-engine-btn').addEventListener('click', () => {
  const name = document.getElementById('engine-name').value.trim();
  const keyword = document.getElementById('engine-keyword').value.trim().toLowerCase();
  const urlTemplate = document.getElementById('engine-url').value.trim();

  if (!name || !keyword || !urlTemplate) {
    showToast('Please fill in all fields', 'warning');
    return;
  }

  if (!urlTemplate.includes('{query}')) {
    showToast('URL template must contain {query} placeholder', 'warning');
    return;
  }

  // Check for duplicate keyword
  if (settings.customSearchEngines.find(e => e.keyword === keyword)) {
    showToast('Keyword already exists', 'warning');
    return;
  }

  settings.customSearchEngines.push({ name, keyword, urlTemplate });
  saveSettings();
  renderCustomEngines();

  // Clear inputs
  document.getElementById('engine-name').value = '';
  document.getElementById('engine-keyword').value = '';
  document.getElementById('engine-url').value = '';
});

function applySettings() {
  // Toggle widget visibility
  const weatherWidget = document.getElementById('weather-widget');
  const todosWidget = document.getElementById('todos-widget');
  const notesWidget = document.getElementById('notes-widget');

  weatherWidget.style.display = settings.showWeather ? 'block' : 'none';
  todosWidget.style.display = settings.showTodos ? 'block' : 'none';
  notesWidget.style.display = settings.showNotes ? 'block' : 'none';

  // Update search placeholder
  const searchEngineNames = {
    google: 'Google',
    bing: 'Bing',
    duckduckgo: 'DuckDuckGo',
  };
  document.getElementById('search-input').placeholder =
    `Search ${searchEngineNames[settings.searchEngine]} or enter URL`;
}

// Settings modal controls
settingsBtn.addEventListener('click', () => {
  settingsModal.classList.add('active');
  populateSettingsForm();
});

settingsCloseBtn.addEventListener('click', () => {
  settingsModal.classList.remove('active');
});

window.addEventListener('click', (e) => {
  if (e.target === settingsModal) {
    settingsModal.classList.remove('active');
  }
});

saveSettingsBtn.addEventListener('click', () => {
  settings.searchEngine = document.getElementById('search-engine-select').value;
  settings.weatherLocation = document.getElementById('weather-location').value.trim();
  settings.weatherApiKey = document.getElementById('weather-api-key').value.trim();
  settings.showWeather = document.getElementById('show-weather').checked;
  settings.showTodos = document.getElementById('show-todos').checked;
  settings.showNotes = document.getElementById('show-notes').checked;

  // Update TabBro settings
  tabBroSettings.suspendEnabled = document.getElementById('tab-suspend-enabled').checked;
  tabBroSettings.suspendAfterMinutes = parseInt(document.getElementById('suspend-after-minutes').value, 10);
  tabBroSettings.deduplicateEnabled = document.getElementById('deduplicate-enabled').checked;
  tabBroSettings.tabLimitEnabled = document.getElementById('tab-limit-enabled').checked;
  tabBroSettings.maxTabs = parseInt(document.getElementById('max-tabs').value, 10);
  tabBroSettings.autoCloseEnabled = document.getElementById('auto-close-enabled').checked;
  tabBroSettings.autoCloseMainTabMinutes = parseInt(document.getElementById('auto-close-main').value, 10);
  tabBroSettings.autoCloseSecondaryTabMinutes = parseInt(document.getElementById('auto-close-secondary').value, 10);

  saveSettings();
  saveTabBroSettings();
  applySettings();
  settingsModal.classList.remove('active');

  showToast('Settings saved', 'success');

  // Reload weather if location changed
  loadWeather();
});

// Close modals with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (modal.classList.contains('active')) {
      modal.classList.remove('active');
      editingBookmark = null;
    }
    if (settingsModal.classList.contains('active')) {
      settingsModal.classList.remove('active');
    }
  }
});

// Wallpaper upload
wallpaperInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const base64 = event.target.result;
    chrome.storage.local.set({ wallpaper: base64 }, () => {
      document.getElementById('wallpaper').style.backgroundImage = `url(${base64})`;
    });
  };
  reader.readAsDataURL(file);
});

// Reset wallpaper
resetWallpaperBtn.addEventListener('click', () => {
  chrome.storage.local.remove('wallpaper', () => {
    document.getElementById('wallpaper').style.backgroundImage = '';
    wallpaperInput.value = '';
  });
});

// Clear weather cache
const clearWeatherCacheBtn = document.getElementById('clear-weather-cache-btn');
clearWeatherCacheBtn.addEventListener('click', async () => {
  await chrome.storage.local.remove(['weatherCache']);
  clearWeatherCacheBtn.textContent = 'Cache cleared!';
  await loadWeather();
  setTimeout(() => {
    clearWeatherCacheBtn.textContent = 'Clear Weather Cache';
  }, 2000);
});



// ============================================================================
// TODOS
// ============================================================================
let todos = [];

function loadTodos() {
  chrome.storage.sync.get(['todos'], (result) => {
    todos = result.todos || [];
    renderTodos();
  });
}

function saveTodos() {
  chrome.storage.sync.set({ todos });
}

function renderTodos() {
  const list = document.getElementById('todos-list');
  list.innerHTML = '';

  todos.forEach((todo) => {
    const li = document.createElement('li');
    li.className = todo.completed ? 'completed' : '';

    const checkbox = document.createElement('span');
    checkbox.className = 'todo-checkbox';
    checkbox.innerHTML = todo.completed ? ICONS.checkSquare : ICONS.square;

    const text = document.createElement('span');
    text.textContent = todo.text;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'todo-delete';
    deleteBtn.innerHTML = ICONS.x;
    deleteBtn.setAttribute('aria-label', 'Delete todo');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTodo(todo.id);
    });

    li.appendChild(checkbox);
    li.appendChild(text);
    li.appendChild(deleteBtn);

    li.addEventListener('click', () => {
      todo.completed = !todo.completed;
      saveTodos();
      renderTodos();
    });

    list.appendChild(li);
  });
}

function addTodo(text) {
  const todo = {
    id: generateId(),
    text,
    completed: false,
  };

  todos.push(todo);
  saveTodos();
  renderTodos();
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos();
  renderTodos();
}

document.getElementById('todo-input').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    const input = e.target;
    const text = input.value.trim();

    if (text) {
      addTodo(text);
      input.value = '';
    }
  }
});

// ============================================================================
// NOTES
// ============================================================================
let notes = '';

function loadNotes() {
  chrome.storage.sync.get(['notes'], (result) => {
    notes = result.notes || '';
    document.getElementById('notes-textarea').value = notes;
  });
}

function saveNotes() {
  chrome.storage.sync.set({ notes });
}

const notesTextarea = document.getElementById('notes-textarea');

// Auto-save on blur (when user clicks away)
notesTextarea.addEventListener('blur', () => {
  notes = notesTextarea.value;
  saveNotes();
});

// Also auto-save every 2 seconds while typing
let notesSaveTimeout;
notesTextarea.addEventListener('input', () => {
  clearTimeout(notesSaveTimeout);
  notesSaveTimeout = setTimeout(() => {
    notes = notesTextarea.value;
    saveNotes();
  }, 2000);
});

// ============================================================================
// WEATHER
// ============================================================================
const WEATHER_CACHE_DURATION = 60 * 60 * 1000; // 60 minutes
const WEATHER_ERROR_CACHE_DURATION = 2 * 60 * 60 * 1000; // 2 hours for errors

async function loadWeather() {
  const weatherInfo = document.getElementById('weather-info');

  // Check if API key is configured
  if (!settings.weatherApiKey) {
    weatherInfo.innerHTML = `
      <div style="font-size: 13px; line-height: 1.6;">
        <div style="margin-bottom: 8px;">Weather requires an API key</div>
        <div style="font-size: 11px; opacity: 0.8;">
          Get your free key at
          <a href="https://openweathermap.org/api" target="_blank" style="color: white; text-decoration: underline;">
            openweathermap.org
          </a>
          <br>Then add it in Settings → Weather
        </div>
      </div>
    `;
    return;
  }

  try {
    // Check cache first
    const cached = await getCachedWeather();
    if (cached) {
      if (cached.error) {
        weatherInfo.innerHTML = `<div style="font-size: 14px; opacity: 0.8;">${cached.error}</div>`;
        return;
      }
      displayWeather(cached);
      return;
    }

    const location = settings.weatherLocation || 'London';
    weatherInfo.textContent = 'Loading weather...';

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      location
    )}&units=metric&appid=${settings.weatherApiKey}`;

    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 429) {
        // Rate limit exceeded - cache this error for 2 hours
        const errorMessage = 'Weather API rate limit exceeded. Please use your own API key.';
        await chrome.storage.local.set({
          weatherCache: {
            error: errorMessage,
            timestamp: Date.now(),
          },
        });
        throw new Error(errorMessage);
      }
      throw new Error('Weather data unavailable');
    }

    const data = await response.json();

    // Cache the successful weather data
    await chrome.storage.local.set({
      weatherCache: {
        data,
        timestamp: Date.now(),
      },
    });

    displayWeather(data);
  } catch (error) {
    weatherInfo.innerHTML = `
      <div style="font-size: 13px; opacity: 0.9; line-height: 1.6;">
        ${error.message || 'Weather unavailable'}
        <div style="font-size: 11px; margin-top: 8px; opacity: 0.7;">
          Get your free API key at
          <a href="https://openweathermap.org/api" target="_blank" style="color: white; text-decoration: underline;">
            openweathermap.org
          </a>
        </div>
      </div>
    `;
    console.error('Weather error:', error);
  }
}

function getCachedWeather() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['weatherCache'], (result) => {
      if (!result.weatherCache) {
        resolve(null);
        return;
      }

      const { data, error, timestamp } = result.weatherCache;
      const age = Date.now() - timestamp;

      // Use different cache durations for success vs error
      const cacheDuration = error ? WEATHER_ERROR_CACHE_DURATION : WEATHER_CACHE_DURATION;

      if (age < cacheDuration) {
        resolve(error ? { error } : data);
      } else {
        // Cache expired, clear it
        chrome.storage.local.remove(['weatherCache']);
        resolve(null);
      }
    });
  });
}

function displayWeather(data) {
  const weatherInfo = document.getElementById('weather-info');
  const temp = Math.round(data.main.temp);
  const description = data.weather[0].description;
  const location = data.name;
  const icon = data.weather[0].icon;

  weatherInfo.innerHTML = `
    <div style="display: flex; align-items: center; gap: 12px;">
      <img
        src="https://openweathermap.org/img/wn/${icon}@2x.png"
        alt="${description}"
        style="width: 64px; height: 64px; margin: -12px;"
      />
      <div>
        <div style="font-size: 32px; font-weight: 300;">${temp}°C</div>
        <div style="font-size: 14px; opacity: 0.9; text-transform: capitalize;">${description}</div>
        <div style="font-size: 12px; opacity: 0.7;">${location}</div>
      </div>
    </div>
  `;
}

// ============================================================================
// WALLPAPER
// ============================================================================
function loadWallpaper() {
  chrome.storage.local.get(['wallpaper'], (result) => {
    if (result.wallpaper) {
      document.getElementById('wallpaper').style.backgroundImage = `url(${result.wallpaper})`;
    }
  });
}

// ============================================================================
// INITIALIZATION
// ============================================================================
loadSettings();
loadTabBroSettings();
loadTopSites();
loadCustomBookmarks();
loadTodos();
loadNotes();
loadWeather();
loadWallpaper();
updateTabStats();

// ============================================================================
// SECOND SCREEN LOGIC
// ============================================================================

const tabGroupsTree = document.getElementById('tab-groups-tree');
const bookmarksTree = document.getElementById('bookmarks-tree');
const contentTitle = document.getElementById('content-title');
const contentGrid = document.getElementById('content-grid');

// Initialize second screen
document.addEventListener('DOMContentLoaded', () => {
  loadBookmarksTree();
  loadTabGroups();
  initScrollIndicator();
});

// ============================================================================
// SCROLL INDICATOR
// ============================================================================
function initScrollIndicator() {
  const scrollIndicator = document.getElementById('scroll-indicator');
  const secondScreen = document.getElementById('second-screen');

  if (!scrollIndicator || !secondScreen) return;

  // Click to scroll to second screen
  scrollIndicator.addEventListener('click', () => {
    secondScreen.scrollIntoView({ behavior: 'smooth' });
  });

  // Hide indicator when scrolling down
  let lastScrollTop = 0;
  window.addEventListener('scroll', () => {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    // If scrolled down more than 100px, hide indicator
    if (scrollTop > 100) {
      scrollIndicator.style.opacity = '0';
      scrollIndicator.style.pointerEvents = 'none';
    } else {
      scrollIndicator.style.opacity = '0.7';
      scrollIndicator.style.pointerEvents = 'auto';
    }

    lastScrollTop = scrollTop;
  });
}


// Load Bookmarks Tree (Lazy Loading)
function loadBookmarksTree() {
  chrome.bookmarks.getTree((tree) => {
    const root = tree[0]; // Root node
    bookmarksTree.innerHTML = '';

    // Usually root has "Bookmarks Bar", "Other Bookmarks", etc.
    if (root.children) {
      root.children.forEach(child => {
        // Only create top-level items, don't recurse yet
        const item = createTreeItem(child, false);
        bookmarksTree.appendChild(item);
      });
    }
  });
}

// ============================================================================
// TAB GROUPS STORAGE
// ============================================================================
let savedTabGroups = [];

// Load saved tab groups from storage
async function loadSavedTabGroups() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['savedTabGroups'], (result) => {
      savedTabGroups = result.savedTabGroups || [];
      resolve(savedTabGroups);
    });
  });
}

// Save a tab group to storage
async function saveTabGroup(group) {
  // Get all tabs in this group
  const tabs = await new Promise((resolve) => {
    chrome.tabs.query({ groupId: group.id }, (tabs) => resolve(tabs));
  });

  const savedGroup = {
    id: `saved_${Date.now()}`,
    name: group.title || `Group ${group.id}`,
    color: group.color,
    savedAt: Date.now(),
    tabs: tabs.map(tab => ({
      title: tab.title,
      url: tab.url,
      favIconUrl: tab.favIconUrl
    }))
  };

  savedTabGroups.push(savedGroup);
  await chrome.storage.sync.set({ savedTabGroups });

  // Reload the tree to show the new saved group
  loadTabGroups();
}

// Delete a saved tab group
async function deleteSavedTabGroup(id) {
  savedTabGroups = savedTabGroups.filter(g => g.id !== id);
  await chrome.storage.sync.set({ savedTabGroups });
  loadTabGroups();
}

// Restore a saved tab group
async function restoreTabGroup(savedGroup) {
  // Create a new tab group
  const firstTab = await chrome.tabs.create({ url: savedGroup.tabs[0].url, active: false });
  const groupId = await chrome.tabs.group({ tabIds: [firstTab.id] });

  // Update group properties
  await chrome.tabGroups.update(groupId, {
    title: savedGroup.name,
    color: savedGroup.color
  });

  // Create remaining tabs
  for (let i = 1; i < savedGroup.tabs.length; i++) {
    const tab = await chrome.tabs.create({ url: savedGroup.tabs[i].url, active: false });
    await chrome.tabs.group({ tabIds: [tab.id], groupId });
  }

  // Reload to show the new active group
  loadTabGroups();
}

// Load Tab Groups (both active and saved)
async function loadTabGroups() {
  tabGroupsTree.innerHTML = '';

  if (!chrome.tabGroups) {
    tabGroupsTree.innerHTML = '<li class="tree-item"><div class="tree-item-content" style="opacity: 0.5;">Not supported</div></li>';
    return;
  }

  // Load saved groups first
  await loadSavedTabGroups();

  // Get active groups
  chrome.tabGroups.query({}, (activeGroups) => {
    const hasContent = activeGroups.length > 0 || savedTabGroups.length > 0;

    if (!hasContent) {
      const empty = document.createElement('li');
      empty.className = 'tree-item';
      empty.innerHTML = '<div class="tree-item-content" style="opacity: 0.5; cursor: default;">No tab groups</div>';
      tabGroupsTree.appendChild(empty);
      return;
    }

    // Render active groups
    if (activeGroups.length > 0) {
      const activeHeader = document.createElement('li');
      activeHeader.className = 'tree-section-header';
      activeHeader.textContent = 'Active';
      tabGroupsTree.appendChild(activeHeader);

      activeGroups.forEach(group => {
        const item = createTabGroupItem(group, 'active');
        tabGroupsTree.appendChild(item);
      });
    }

    // Render saved groups
    if (savedTabGroups.length > 0) {
      const savedHeader = document.createElement('li');
      savedHeader.className = 'tree-section-header';
      savedHeader.textContent = 'Saved';
      tabGroupsTree.appendChild(savedHeader);

      savedTabGroups.forEach(group => {
        const item = createTabGroupItem(group, 'saved');
        tabGroupsTree.appendChild(item);
      });
    }
  });
}

// Create a tree item for Bookmarks
function createTreeItem(node, expanded = false) {
  const li = document.createElement('li');
  li.className = 'tree-item';

  const content = document.createElement('div');
  content.className = 'tree-item-content';

  // Icon
  const icon = document.createElement('span');
  icon.className = 'tree-icon';
  if (node.children) {
    icon.innerHTML = ICONS.folder;
  } else {
    icon.innerHTML = ICONS.link;
  }

  // Toggle arrow for folders
  if (node.children) {
    const toggle = document.createElement('span');
    toggle.className = 'tree-toggle';
    if (expanded) toggle.classList.add('expanded');
    toggle.textContent = '▶';
    content.appendChild(toggle);

    content.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent bubbling
      toggleFolder(li, node, toggle);
      selectTreeItem(content, node);
    });
  } else {
    // Leaf node (bookmark)
    const spacer = document.createElement('span');
    spacer.style.width = '16px';
    spacer.style.display = 'inline-block';
    content.appendChild(spacer);

    content.addEventListener('click', () => {
      window.location.href = node.url;
    });
  }

  const label = document.createElement('span');
  label.textContent = node.title || '(No Title)';

  content.appendChild(icon);
  content.appendChild(label);
  li.appendChild(content);

  // Container for children (initially empty unless expanded)
  if (node.children) {
    const ul = document.createElement('ul');
    ul.className = 'tree-children';
    if (expanded) {
      ul.classList.add('expanded');
      node.children.forEach(child => {
        ul.appendChild(createTreeItem(child, false));
      });
    }
    li.appendChild(ul);
  }

  return li;
}

// Toggle folder expansion
function toggleFolder(li, node, toggle) {
  const ul = li.querySelector('.tree-children');
  if (!ul) return;

  const isExpanded = ul.classList.toggle('expanded');
  toggle.classList.toggle('expanded', isExpanded);

  // Lazy load children if expanding and empty
  if (isExpanded && ul.children.length === 0 && node.children) {
    const fragment = document.createDocumentFragment();
    node.children.forEach(child => {
      fragment.appendChild(createTreeItem(child, false));
    });
    ul.appendChild(fragment);
  }
}

// Create a tree item for Tab Groups
function createTabGroupItem(group, type = 'active') {
  const li = document.createElement('li');
  li.className = 'tree-item';

  const content = document.createElement('div');
  content.className = 'tree-item-content';

  const icon = document.createElement('span');
  icon.className = 'tree-icon';

  if (type === 'active') {
    icon.innerHTML = ICONS.tabs;
    icon.style.color = group.color;
  } else {
    icon.innerHTML = ICONS.archive;
    icon.style.color = 'rgba(255, 255, 255, 0.6)';
  }

  const label = document.createElement('span');
  if (type === 'active') {
    label.textContent = group.title || `Group ${group.id}`;
  } else {
    label.textContent = group.name;
  }

  content.appendChild(icon);
  content.appendChild(label);

  // Add action buttons
  const actions = document.createElement('div');
  actions.className = 'tree-item-actions';

  if (type === 'active') {
    // Save button for active groups
    const saveBtn = document.createElement('button');
    saveBtn.className = 'tree-action-btn save-btn';
    saveBtn.innerHTML = ICONS.save;
    saveBtn.title = 'Save this group';
    saveBtn.setAttribute('aria-label', 'Save this group');
    saveBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      saveTabGroup(group);
    });
    actions.appendChild(saveBtn);

    // Click to show tabs
    content.addEventListener('click', () => {
      selectTreeItem(content, { type: 'group', ...group });
    });
  } else {
    // Restore button for saved groups
    const restoreBtn = document.createElement('button');
    restoreBtn.className = 'tree-action-btn restore-btn';
    restoreBtn.innerHTML = ICONS.refresh;
    restoreBtn.title = 'Restore this group';
    restoreBtn.setAttribute('aria-label', 'Restore this group');
    restoreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      restoreTabGroup(group);
    });
    actions.appendChild(restoreBtn);

    // Delete button for saved groups
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'tree-action-btn delete-btn';
    deleteBtn.innerHTML = ICONS.x;
    deleteBtn.title = 'Delete saved group';
    deleteBtn.setAttribute('aria-label', 'Delete saved group');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (confirm(`Delete saved group "${group.name}"?`)) {
        deleteSavedTabGroup(group.id);
      }
    });
    actions.appendChild(deleteBtn);

    // Click to show tabs
    content.addEventListener('click', () => {
      selectTreeItem(content, { type: 'saved', ...group });
    });
  }

  content.appendChild(actions);
  li.appendChild(content);
  return li;
}

// Handle selection of a tree item
function selectTreeItem(element, data) {
  // Remove active class from all items
  document.querySelectorAll('.tree-item-content').forEach(el => el.classList.remove('active'));
  element.classList.add('active');

  // Update content area
  contentTitle.textContent = data.title || data.name || 'Selected';
  contentGrid.innerHTML = '';

  if (data.type === 'group') {
    // Render tabs in active group
    chrome.tabs.query({ groupId: data.id }, (tabs) => {
      tabs.forEach(tab => {
        contentGrid.appendChild(createContentCard(tab));
      });
    });
  } else if (data.type === 'saved') {
    // Render tabs in saved group
    data.tabs.forEach(tab => {
      contentGrid.appendChild(createContentCard(tab));
    });
  } else if (data.children) {
    // Render bookmarks in folder
    data.children.forEach(child => {
      contentGrid.appendChild(createContentCard(child));
    });
  }
}

// Create a card for the content grid
function createContentCard(item) {
  const card = document.createElement('a');
  card.className = 'content-card';

  if (item.url) {
    card.href = item.url;
  } else {
    // It's a folder
    card.href = '#';
    card.addEventListener('click', (e) => {
      e.preventDefault();
      // Navigate to this folder
      navigateToFolder(item);
    });
  }

  const icon = document.createElement('div');
  icon.className = 'card-icon';

  if (item.children) {
    icon.innerHTML = ICONS.folder;
  } else {
    const img = document.createElement('img');
    img.src = getFaviconUrl(item.url || '');
    img.onerror = () => {
      img.style.display = 'none';
      icon.innerHTML = ICONS.globe;
    };
    icon.appendChild(img);
  }

  const title = document.createElement('div');
  title.className = 'card-title';
  title.textContent = item.title || item.name || '(No Title)';

  const url = document.createElement('div');
  url.className = 'card-url';
  url.textContent = item.children ? `${item.children.length} items` : (item.url || '');

  card.appendChild(icon);
  card.appendChild(title);
  card.appendChild(url);

  return card;
}

// Navigate to a folder: expand in sidebar and show contents
function navigateToFolder(folderNode) {
  // Find the corresponding tree item in the sidebar
  const treeItem = findTreeItemByNode(folderNode);

  if (treeItem) {
    const content = treeItem.querySelector('.tree-item-content');
    const toggle = content.querySelector('.tree-toggle');

    // Expand the folder if not already expanded
    const childrenContainer = treeItem.querySelector('.tree-children');
    if (childrenContainer && !childrenContainer.classList.contains('expanded')) {
      toggleFolder(treeItem, folderNode, toggle);
    }

    // Select and display the folder contents
    selectTreeItem(content, folderNode);

    // Scroll the tree item into view
    content.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

// Find a tree item by matching the bookmark node
function findTreeItemByNode(targetNode) {
  const allTreeItems = document.querySelectorAll('.tree-item');

  for (const item of allTreeItems) {
    const content = item.querySelector('.tree-item-content');
    const label = content.querySelector('span:last-child');

    // Match by title (simple approach)
    if (label && label.textContent === (targetNode.title || '(No Title)')) {
      return item;
    }
  }

  return null;
}
