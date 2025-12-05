// ABOUTME: Main JavaScript for new tab page functionality
// ABOUTME: Handles bookmarks CRUD, search, clock updates, todos, and widgets using chrome.storage API

// ============================================================================
// DATA STRUCTURES
// ============================================================================
// bookmarks: Array<{id: string, name: string, url: string, icon: string}>
// todos: Array<{id: string, text: string, completed: boolean}>
// settings: {wallpaper: string, searchEngine: string}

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
  showTimer: true,
  showQuicklinks: true,
  timerDuration: 25,
};

const searchEngines = {
  google: 'https://www.google.com/search?q=',
  bing: 'https://www.bing.com/search?q=',
  duckduckgo: 'https://duckduckgo.com/?q=',
};

document.getElementById('search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const query = document.getElementById('search-input').value.trim();

  if (!query) return;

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
  document.getElementById('show-timer').checked = settings.showTimer;
  document.getElementById('show-quicklinks').checked = settings.showQuicklinks;
  document.getElementById('timer-duration').value = settings.timerDuration;
}

function applySettings() {
  // Toggle widget visibility
  const weatherWidget = document.getElementById('weather-widget');
  const todosWidget = document.getElementById('todos-widget');
  const notesWidget = document.getElementById('notes-widget');
  const timerWidget = document.getElementById('timer-widget');
  const quicklinksWidget = document.getElementById('quicklinks-widget');

  weatherWidget.style.display = settings.showWeather ? 'block' : 'none';
  todosWidget.style.display = settings.showTodos ? 'block' : 'none';
  notesWidget.style.display = settings.showNotes ? 'block' : 'none';
  timerWidget.style.display = settings.showTimer ? 'block' : 'none';
  quicklinksWidget.style.display = settings.showQuicklinks ? 'block' : 'none';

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
  settings.showTimer = document.getElementById('show-timer').checked;
  settings.showQuicklinks = document.getElementById('show-quicklinks').checked;
  settings.timerDuration = parseInt(document.getElementById('timer-duration').value, 10);

  saveSettings();
  applySettings();
  settingsModal.classList.remove('active');

  // Reload weather if location changed
  loadWeather();

  // Reset timer if duration changed
  resetTimer();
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

    li.appendChild(checkbox);
    li.appendChild(text);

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
const WEATHER_API_KEY = 'bd5e378503939ddaee76f12ad7a97608';
const WEATHER_CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

async function loadWeather() {
  const weatherInfo = document.getElementById('weather-info');

  try {
    // Check cache first
    const cached = await getCachedWeather();
    if (cached) {
      displayWeather(cached);
      return;
    }

    // Get location from settings or use default
    const location = settings.weatherLocation || 'London';

    // Fetch weather data
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      location
    )}&units=metric&appid=${WEATHER_API_KEY}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Weather data unavailable');
    }

    const data = await response.json();

    // Cache the weather data
    chrome.storage.local.set({
      weatherCache: {
        data,
        timestamp: Date.now(),
      },
    });

    displayWeather(data);
  } catch (error) {
    weatherInfo.textContent = 'Weather unavailable';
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

      const { data, timestamp } = result.weatherCache;
      const age = Date.now() - timestamp;

      if (age < WEATHER_CACHE_DURATION) {
        resolve(data);
      } else {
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
// TIMER (POMODORO)
// ============================================================================
let timerState = {
  remaining: 25 * 60, // seconds
  state: 'idle', // 'idle' | 'running' | 'paused' | 'done'
  interval: null,
};

const timerDisplay = document.getElementById('timer-display');
const timerWidget = document.getElementById('timer-widget');
const timerStartBtn = document.getElementById('timer-start-btn');
const timerPauseBtn = document.getElementById('timer-pause-btn');
const timerResetBtn = document.getElementById('timer-reset-btn');

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTime(timerState.remaining);
}

function startTimer() {
  if (timerState.state === 'running') return;

  timerState.state = 'running';
  timerWidget.classList.remove('paused', 'done');
  timerWidget.classList.add('running');
  timerStartBtn.style.display = 'none';
  timerPauseBtn.style.display = 'inline-block';

  timerState.interval = setInterval(() => {
    timerState.remaining--;
    updateTimerDisplay();

    if (timerState.remaining <= 0) {
      timerState.state = 'done';
      timerWidget.classList.remove('running', 'paused');
      timerWidget.classList.add('done');
      clearInterval(timerState.interval);
      timerStartBtn.style.display = 'inline-block';
      timerPauseBtn.style.display = 'none';

      // Optional: Play notification sound or show notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Timer Complete!', {
          body: 'Your Pomodoro timer has finished.',
        });
      }
    }
  }, 1000);
}

function pauseTimer() {
  if (timerState.state !== 'running') return;

  timerState.state = 'paused';
  timerWidget.classList.remove('running', 'done');
  timerWidget.classList.add('paused');
  clearInterval(timerState.interval);
  timerStartBtn.style.display = 'inline-block';
  timerPauseBtn.style.display = 'none';
}

function resetTimer() {
  timerState.state = 'idle';
  timerState.remaining = settings.timerDuration * 60;
  timerWidget.classList.remove('running', 'paused', 'done');
  clearInterval(timerState.interval);
  updateTimerDisplay();
  timerStartBtn.style.display = 'inline-block';
  timerPauseBtn.style.display = 'none';
}

timerStartBtn.addEventListener('click', startTimer);
timerPauseBtn.addEventListener('click', pauseTimer);
timerResetBtn.addEventListener('click', resetTimer);

// Initialize timer display
resetTimer();

// ============================================================================
// QUICK LINKS
// ============================================================================
let quicklinks = [];

function loadQuicklinks() {
  chrome.storage.sync.get(['quicklinks'], (result) => {
    quicklinks = result.quicklinks || [];
    renderQuicklinks();
  });
}

function saveQuicklinks() {
  chrome.storage.sync.set({ quicklinks });
}

function renderQuicklinks() {
  const list = document.getElementById('quicklinks-list');
  list.innerHTML = '';

  quicklinks.forEach((link) => {
    const li = document.createElement('li');

    const anchor = document.createElement('a');
    anchor.href = link.url;
    anchor.textContent = link.name;
    anchor.target = '_blank';

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '×';
    deleteBtn.addEventListener('click', () => {
      deleteQuicklink(link.id);
    });

    li.appendChild(anchor);
    li.appendChild(deleteBtn);
    list.appendChild(li);
  });
}

function addQuicklink(name, url) {
  const link = {
    id: generateId(),
    name,
    url: url.startsWith('http') ? url : `https://${url}`,
  };

  quicklinks.push(link);
  saveQuicklinks();
  renderQuicklinks();
}

function deleteQuicklink(id) {
  quicklinks = quicklinks.filter(l => l.id !== id);
  saveQuicklinks();
  renderQuicklinks();
}

document.getElementById('quicklink-input').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    const input = e.target;
    const text = input.value.trim();

    if (text) {
      // Parse input: "Name | URL" or just "URL"
      const parts = text.split('|').map(p => p.trim());
      let name, url;

      if (parts.length === 2) {
        name = parts[0];
        url = parts[1];
      } else {
        url = parts[0];
        // Extract name from URL
        try {
          const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
          name = urlObj.hostname.replace('www.', '');
        } catch {
          name = url;
        }
      }

      if (url) {
        addQuicklink(name, url);
        input.value = '';
      }
    }
  }
});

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
loadBookmarks();
loadTodos();
loadNotes();
loadQuicklinks();
loadWeather();
loadWallpaper();
