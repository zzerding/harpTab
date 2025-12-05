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
}

function applySettings() {
  // Toggle widget visibility
  const weatherWidget = document.getElementById('weather-widget');
  const todosWidget = document.getElementById('todos-widget');

  weatherWidget.style.display = settings.showWeather ? 'block' : 'none';
  todosWidget.style.display = settings.showTodos ? 'block' : 'none';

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

  saveSettings();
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
loadWeather();
loadWallpaper();
