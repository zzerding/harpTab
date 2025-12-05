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
document.getElementById('search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const query = document.getElementById('search-input').value.trim();

  if (!query) return;

  // If it looks like a URL, navigate directly
  if (query.includes('.') && !query.includes(' ')) {
    const url = query.startsWith('http') ? query : `https://${query}`;
    window.location.href = url;
  } else {
    // Otherwise, search Google
    window.location.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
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
function loadWeather() {
  // For now, just show a placeholder
  // We'll implement real weather API later
  document.getElementById('weather-info').textContent = 'Weather widget coming soon!';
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
loadBookmarks();
loadTodos();
loadWeather();
loadWallpaper();
