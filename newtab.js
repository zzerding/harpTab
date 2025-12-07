// ABOUTME: Main JavaScript for new tab page functionality
// ABOUTME: Handles bookmarks CRUD, search, clock updates, todos, and widgets using chrome.storage API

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
        alert(`Closed ${closeResponse.closed} duplicate tabs`);
        updateTabStats();
      }
    } else {
      alert('No duplicate tabs found!');
    }
  } catch (error) {
    console.error('Find duplicates error:', error);
    alert('Failed to find duplicates');
  }
});

document.getElementById('suspend-heavy-btn').addEventListener('click', async () => {
  try {
    await chrome.runtime.sendMessage({ action: 'suspendAllHeavy' });
    alert('Heavy tabs suspended');
    updateTabStats();
  } catch (error) {
    console.error('Suspend heavy tabs error:', error);
    alert('Failed to suspend tabs');
  }
});

document.getElementById('reopen-closed-btn').addEventListener('click', async () => {
  try {
    await chrome.runtime.sendMessage({ action: 'reopenLastClosed' });
  } catch (error) {
    console.error('Reopen closed tab error:', error);
    alert('Failed to reopen last closed tab');
  }
});

// ============================================================================
// CLOCK
// ============================================================================
function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('clock').textContent = `${hours}:${minutes}`;
}

updateClock();
setInterval(updateClock, 1000);

// ============================================================================
// SEARCH
// ============================================================================
// Settings will be loaded before search is used
let settings = {
  searchEngine: 'google',
  weatherLocation: '',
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
      bookmark: '★',
      history: '🕐',
      tab: '📑'
    };
    typeLabel.textContent = typeIcons[suggestion.type] || '';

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

// ============================================================================
// BOOKMARKS
// ============================================================================
let bookmarks = [];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getFaviconUrl(url) {
  try {
    const domain = new URL(url).origin;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
  } catch {
    return '';
  }
}

function loadBookmarks() {
  chrome.storage.sync.get(['bookmarks'], (result) => {
    bookmarks = result.bookmarks || [];
    renderBookmarks();
  });
}

function saveBookmarks() {
  chrome.storage.sync.set({ bookmarks });
}

function renderBookmarks() {
  const grid = document.getElementById('bookmarks-grid');
  grid.innerHTML = '';

  bookmarks.forEach((bookmark) => {
    const item = document.createElement('div');
    item.className = 'bookmark-item';

    const icon = document.createElement('div');
    icon.className = 'bookmark-icon';

    const faviconUrl = getFaviconUrl(bookmark.url);
    if (faviconUrl) {
      const img = document.createElement('img');
      img.src = faviconUrl;
      img.alt = bookmark.name;
      icon.appendChild(img);
    } else {
      icon.textContent = bookmark.name.charAt(0).toUpperCase();
    }

    const name = document.createElement('div');
    name.className = 'bookmark-name';
    name.textContent = bookmark.name;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'bookmark-delete';
    deleteBtn.textContent = '×';
    deleteBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      deleteBookmark(bookmark.id);
    });

    item.appendChild(deleteBtn);
    item.appendChild(icon);
    item.appendChild(name);

    item.addEventListener('click', () => {
      window.location.href = bookmark.url;
    });

    grid.appendChild(item);
  });
}

function addBookmark(name, url) {
  const bookmark = {
    id: generateId(),
    name,
    url: url.startsWith('http') ? url : `https://${url}`,
  };

  bookmarks.push(bookmark);
  saveBookmarks();
  renderBookmarks();
}

function deleteBookmark(id) {
  bookmarks = bookmarks.filter(b => b.id !== id);
  saveBookmarks();
  renderBookmarks();
}

// ============================================================================
// BOOKMARK MODAL
// ============================================================================
const modal = document.getElementById('bookmark-modal');
const addBtn = document.getElementById('add-bookmark-btn');
const closeBtn = document.querySelector('.close');
const bookmarkForm = document.getElementById('bookmark-form');

addBtn.addEventListener('click', () => {
  modal.classList.add('active');
  document.getElementById('bookmark-name').value = '';
  document.getElementById('bookmark-url').value = '';
  document.getElementById('bookmark-name').focus();
});

closeBtn.addEventListener('click', () => {
  modal.classList.remove('active');
});

window.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.classList.remove('active');
  }
});

bookmarkForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('bookmark-name').value.trim();
  const url = document.getElementById('bookmark-url').value.trim();

  if (name && url) {
    addBookmark(name, url);
    modal.classList.remove('active');
  }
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
    alert('Please fill in all fields');
    return;
  }

  if (!urlTemplate.includes('{query}')) {
    alert('URL template must contain {query} placeholder');
    return;
  }

  // Check for duplicate keyword
  if (settings.customSearchEngines.find(e => e.keyword === keyword)) {
    alert('Keyword already exists');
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

  // Reload weather if location changed
  loadWeather();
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
// IMPORT CHROME BOOKMARKS
// ============================================================================
const importBookmarksBtn = document.getElementById('import-bookmarks-btn');

importBookmarksBtn.addEventListener('click', async () => {
  try {
    // Check if bookmarks API is available
    if (!chrome.bookmarks) {
      throw new Error('Bookmarks permission not available. Please reload the extension at chrome://extensions/');
    }

    importBookmarksBtn.textContent = 'Importing...';
    importBookmarksBtn.disabled = true;

    const tree = await chrome.bookmarks.getTree();
    const importedBookmarks = [];

    // Recursively find bookmarks in bookmark bar
    function findBookmarks(nodes) {
      for (const node of nodes) {
        // Bookmark bar is usually id '1'
        if (node.title === 'Bookmarks Bar' || node.title === 'Bookmarks bar') {
          extractBookmarks(node.children || []);
        }
        if (node.children) {
          findBookmarks(node.children);
        }
      }
    }

    function extractBookmarks(nodes) {
      for (const node of nodes) {
        if (node.url) {
          // It's a bookmark, not a folder
          importedBookmarks.push({
            id: generateId(),
            name: node.title || 'Untitled',
            url: node.url,
          });
        }
        // Don't recurse into subfolders - only top level bookmarks
      }
    }

    findBookmarks(tree);

    // Deduplicate by URL
    const existingUrls = new Set(bookmarks.map(b => b.url));
    const newBookmarks = importedBookmarks.filter(b => !existingUrls.has(b.url));

    bookmarks.push(...newBookmarks);
    saveBookmarks();
    renderBookmarks();

    importBookmarksBtn.textContent = `Imported ${newBookmarks.length} bookmarks`;
    setTimeout(() => {
      importBookmarksBtn.textContent = 'Import from Chrome';
      importBookmarksBtn.disabled = false;
    }, 2000);
  } catch (error) {
    console.error('Import error:', error);

    // Show helpful error message
    if (error.message.includes('permission')) {
      importBookmarksBtn.textContent = 'Reload extension first!';
    } else {
      importBookmarksBtn.textContent = 'Import failed';
    }

    setTimeout(() => {
      importBookmarksBtn.textContent = 'Import from Chrome';
      importBookmarksBtn.disabled = false;
    }, 3000);
  }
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
    checkbox.textContent = todo.completed ? '☑' : '☐';

    const text = document.createElement('span');
    text.textContent = todo.text;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'todo-delete';
    deleteBtn.textContent = '×';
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
// Note: Get your own API key from https://openweathermap.org/api
// This demo key has limited requests - replace with your own for production use
const WEATHER_API_KEY = '81b54fc10e8ae40742849b6c44a8e4fc';
const WEATHER_CACHE_DURATION = 60 * 60 * 1000; // 60 minutes (increased from 30)
const WEATHER_ERROR_CACHE_DURATION = 2 * 60 * 60 * 1000; // 2 hours for errors

async function loadWeather() {
  const weatherInfo = document.getElementById('weather-info');

  try {
    // Check cache first
    const cached = await getCachedWeather();
    if (cached) {
      if (cached.error) {
        // Cached error state
        weatherInfo.innerHTML = `<div style="font-size: 14px; opacity: 0.8;">${cached.error}</div>`;
        return;
      }
      displayWeather(cached);
      return;
    }

    // Get location from settings or use default
    const location = settings.weatherLocation || 'London';

    weatherInfo.textContent = 'Loading weather...';

    // Fetch weather data
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      location
    )}&units=metric&appid=${WEATHER_API_KEY}`;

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
loadBookmarks();
loadTodos();
loadNotes();
loadWeather();
loadWallpaper();
updateTabStats();
