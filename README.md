# Harp Tab

<div align="center">

**A Powerful Chrome New Tab Extension**

Integrated bookmark management, intelligent search, useful widgets, and advanced tab management features

[中文文档](./readme_zh.md) • [Installation](#installation) • [Features](#features) • [Usage Guide](#usage-guide) • [Development](#development)

</div>

---

## 📸 Screenshots

![Main Interface](./docs/imgs/screencapture-1.jpg)
*Main interface with bookmarks, search, and widgets*

![Tab Groups Management](./docs/imgs/screencapture-2.jpg)
*Advanced tab groups and bookmark tree view*

---

## 📋 Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Usage Guide](#usage-guide)
- [Permissions](#permissions)
- [Development](#development)
- [FAQ](#faq)
- [Version History](#version-history)

---

## ✨ Features

### 🔖 Bookmark Management

#### Top Sites
- **Auto Collection**: Automatically displays your 10 most visited websites
- **Custom Names**: Set custom display names for top sites
- **Quick Access**: One-click access to your favorite sites
- **Edit & Delete**: Edit names and remove unwanted sites

#### Custom Bookmarks
- **Manual Addition**: Add up to 10 custom bookmarks
- **Quick Add**: Right-click or click extension icon to instantly add current page
- **Full Control**: Customize names and URLs
- **Drag to Reorder**: Support for drag-and-drop reordering (coming soon)
- **Favicon Display**: Automatically fetches website icons
- **Duplicate Detection**: Prevents adding the same URL twice

#### Bookmark Tree View
- **Scroll to View**: Scroll down to see your complete Chrome bookmark tree
- **Folder Expansion**: Click folders to expand/collapse sub-bookmarks
- **Quick Navigation**: Click bookmarks to navigate directly

### 🔍 Intelligent Search

- **Multi-Source Suggestions**: Get search suggestions from bookmarks, history, and open tabs
- **Smart Sorting**: Intelligently sorted by visit frequency and relevance
- **Keyboard Navigation**: Use ↑/↓ to select, Tab to autocomplete
- **Custom Search Engines**: 
  - Add unlimited custom search engines
  - Quick search with keywords (e.g., `yt tutorial` to search YouTube)
  - Pre-configured Google, Bing, DuckDuckGo
- **Direct URL Access**: Enter content with `.` to visit websites directly

### 📑 Tab Groups Management

> **New Feature!** Complete tab group persistence and management system

#### Active Tab Groups
- **Real-time Display**: View all currently open tab groups
- **Save Function**: One-click save tab groups for later restoration
- **Color Indicators**: Display tab group color markers
- **Quick Preview**: Click to view all tabs in a group

#### Saved Tab Groups
- **Persistent Storage**: Saved tab groups sync across devices
- **One-Click Restore**: Quickly restore entire tab groups
- **Management Operations**: 
  - 💾 Save active tab groups
  - ↻ Restore saved tab groups
  - × Delete unwanted saved groups
- **Detailed Info**: Display save time and tab count

### 🎛️ Advanced Tab Management

#### 🛌 Tab Suspension
- **Auto Memory Management**: Automatically suspend idle tabs to free memory and CPU
- **Configurable Timeout**: Customize idle time (default 30 minutes)
- **Instant Restore**: Click suspended tabs to restore immediately
- **Exclusion List**: Prevent specific sites from being suspended
- **Visual Indicator**: Suspended tabs show placeholder pages

#### 🔍 Duplicate Tab Detection
- **Auto Detection**: Automatically find and close duplicate tabs while browsing
- **Manual Scan**: "Find Duplicates" button to scan all open tabs
- **Smart Handling**: Focus existing tabs instead of opening duplicates
- **Protect Pinned Tabs**: Never close pinned tabs

#### 📊 Tab Limit
- **Enforce Limits**: Set maximum tab count (5-100)
- **Auto Suspend Oldest**: Suspend least-used tabs when limit is reached
- **Exclude Pinned Tabs**: Pinned tabs don't count toward limit
- **Prevent Tab Sprawl**: Stop tabs from growing out of control

#### ⏰ Auto-Close Idle Tabs
- **Configurable Timeout**: Different settings for primary and secondary tabs
- **Primary Tabs**: Close after 10 minutes of inactivity (configurable 1-60 minutes)
- **Secondary Tabs**: Close after 1 minute of inactivity (configurable 1-60 minutes)
- **Smart Tracking**: Distinguish between active and background tabs
- **Respect Pinned Tabs**: Never auto-close pinned tabs

#### ⚡ One-Click Operations
- **Reopen Last Closed**: Immediately restore recently closed tabs
- **Suspend Heavy Tabs**: Find and suspend memory-intensive tabs
- **Find Duplicates**: Scan and close duplicate URLs
- **Tab Statistics**: Real-time display of total and suspended tab counts

### 🧩 Useful Widgets

#### ⏰ Clock
- Real-time current time display
- 24-hour format

#### ✅ To-Do List
- Add and manage to-do items
- Click to mark complete/incomplete
- Click delete button to remove items
- Cross-device sync

#### 📝 Notes
- Quick notepad
- Auto-save after 2 seconds
- Cross-device sync

#### 🌤️ Weather
- Real-time weather information
- Display temperature, conditions, and icons
- Auto-update every 30 minutes
- Customizable city

### 🎨 Personalization

- **Custom Wallpaper**: Upload your own background images
- **Widget Toggles**: Show/hide individual widgets
- **Search Engine Selection**: Google, Bing, or DuckDuckGo
- **Custom Search Engines**: Add any number of custom search engines

### ☁️ Data Sync

- **Cross-Device Sync** (via `chrome.storage.sync`):
  - Custom bookmarks
  - Top sites custom names
  - Saved tab groups
  - To-do items
  - Notes
  - All settings
  - Tab management settings
  
- **Local Storage** (via `chrome.storage.local`):
  - Wallpaper images
  - Weather cache
  - Suspended tab URLs

---

## 📦 Installation

### Developer Mode Installation

1. **Download Extension**:
   ```bash
   git clone <repository-url>
   cd chrome-newtab
   ```

2. **Load into Chrome**:
   - Open Chrome browser
   - Visit `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked"
   - Select the `chrome-newtab` directory

3. **Test**:
   - Open a new tab (Cmd+T / Ctrl+T)
   - You should see the custom new tab page

---

## 📖 Usage Guide

### ⚙️ Settings

Click the ⚙️ button in the top right to open the settings panel:

#### Wallpaper Settings
- Upload custom background images
- Reset to default gradient background

#### Search Engine
- Select default search engine: Google / Bing / DuckDuckGo
- Add custom search engines:
  - **Name**: e.g., "YouTube"
  - **Keyword**: e.g., "yt"
  - **URL Template**: Use `{query}` placeholder
  
  Common examples:
  ```
  YouTube: https://youtube.com/results?search_query={query}
  GitHub: https://github.com/search?q={query}
  Reddit: https://reddit.com/search?q={query}
  Wikipedia: https://en.wikipedia.org/wiki/{query}
  ```

#### Weather Settings
- Enter city name (e.g., "Beijing", "New York")
- Clear weather cache to force refresh

#### Widget Toggles
- Toggle display of weather, to-do, and notes widgets

#### Tab Management Settings
- **Tab Suspension**: Enable/disable auto-suspend, set timeout (1-120 minutes)
- **Duplicate Detection**: Enable/disable auto duplicate tab detection
- **Tab Limit**: Enable tab limit and set maximum count (5-100)
- **Auto-Close**: Enable idle tab closing, set separate timeouts for primary/secondary tabs

### 📚 Bookmark Usage

#### Top Sites
- Automatically displays your 10 most visited websites
- Click ✎ edit button to customize display names
- Click × delete button to hide unwanted sites
- Click bookmarks to visit directly

#### Custom Bookmarks
- **Quick Add Methods**:
  - Click extension icon in toolbar to add current page
  - Right-click on any page → "Add to Quick Bookmarks"
  - Click "+ Add Bookmark" button on new tab page
- Enter name and URL (when adding manually)
- Click ✎ to edit bookmark info
- Click × to delete bookmarks
- Maximum 10 custom bookmarks

#### Bookmark Tree (Scroll to View)
- Scroll down the page to see your complete Chrome bookmark tree
- Click folders to expand/collapse
- Click bookmarks to navigate directly

### 📑 Tab Groups Management

#### View Tab Groups
- Scroll down to the second screen to see the sidebar
- **Tab Groups** area displays all tab groups
- Divided into "Active" and "Saved" sections

#### Save Tab Groups
1. Find the tab group you want to save in the "Active" section
2. Click the 💾 save button
3. The tab group will appear in the "Saved" section

#### Restore Tab Groups
1. Find the tab group you want to restore in the "Saved" section
2. Click the ↻ restore button
3. All tabs will open in a new tab group

#### Delete Saved Tab Groups
1. Find the tab group you want to delete in the "Saved" section
2. Click the × delete button
3. Confirm deletion

#### View Tab Group Contents
- Click any tab group name
- The content area on the right will display all tabs in that group
- Click tab cards to navigate directly

### 🔍 Search Usage

#### Basic Search
- Enter content in the search box and press Enter
- URLs (containing `.`) will be visited directly
- Other content uses the default search engine

#### Smart Suggestions
- Enter 1+ characters to automatically show suggestions
- Suggestion sources:
  - ★ Bookmarks
  - 🕐 Browsing history (last 90 days)
  - 📑 Open tabs
- Use ↑/↓ to navigate
- Press Tab to autocomplete
- Press Enter to select
- Press Esc to close suggestions

#### Custom Search Engines
- Format: `keyword search content`
- Example: `yt javascript tutorial` → Search on YouTube
- Example: `gh react` → Search on GitHub

### 🎛️ Tab Management Widget

Located in the main page widget area:

- **Tab Statistics**: Display total tabs and suspended tabs (updates every 5 seconds)
- **Find Duplicates**: Scan and close duplicate tabs
- **Suspend Heavy**: Suspend all tabs idle for 5+ minutes
- **Reopen**: Restore recently closed tabs

---

## 🔐 Permissions

This extension requires the following permissions:

| Permission | Purpose |
|------------|---------|
| `storage` | Save bookmarks, to-dos, notes, settings |
| `bookmarks` | Import Chrome bookmarks, display bookmark tree |
| `tabs` | Tab management features (suspend, dedupe, limit) |
| `tabGroups` | Tab group management and persistence |
| `history` | Find frequently visited sites, search suggestions |
| `topSites` | Get most visited websites |
| `alarms` | Scheduled auto-refresh and periodic checks |
| `sessions` | Restore recently closed tabs |
| `notifications` | Tab reminder notifications |
| `contextMenus` | Right-click menu features |

---

## 🌤️ Weather API

Uses OpenWeatherMap API to fetch weather data:

- **Free Quota**: 60 calls/minute, 1,000,000 calls/month
- **Smart Caching**:
  - Successful data cached for **60 minutes**
  - Failed requests (429 errors) cached for **2 hours**
  - Prevents excessive API calls

### Get Your Own API Key

1. Visit https://openweathermap.org/api to register
2. Replace `WEATHER_API_KEY` in `newtab.js` (around line 592)
3. Built-in demo key has limited requests and may be rate-limited

> **Note**: If you see "Weather API rate limit exceeded", the extension will automatically stop for 2 hours to prevent wasting requests. It's recommended to get your own free API key.

---

## 🛠️ Development

### File Structure

```
chrome-newtab/
├── manifest.json    # Extension configuration and permissions
├── background.js    # Background Service Worker, handles tab management
├── newtab.html      # Main new tab page HTML
├── newtab.js        # New tab page functionality logic
├── styles.css       # All styles
└── README.md        # This file
```

### Architecture Design

```mermaid
graph TB
    A[New Tab Page] -->|Message Passing| B[Background Worker]
    A -->|Read/Write| C[chrome.storage.sync]
    A -->|Read/Write| D[chrome.storage.local]
    B -->|Manage| E[Tabs API]
    B -->|Manage| F[Tab Groups API]
    B -->|Schedule| G[Alarms API]
    C -->|Sync| H[Cross-device Data]
    D -->|Store| I[Large Local Data]
```

- **New Tab Page**: HTML/CSS/JS interface, handles bookmarks, search, widgets
- **Background Worker**: Service Worker handles tab management, scheduled tasks, notifications
- **Communication**: Message passing between new tab page and background worker
- **Storage**:
  - `chrome.storage.sync`: Settings, bookmarks, tab groups (cross-device sync)
  - `chrome.storage.local`: Wallpapers, cache (local storage)

### Tech Stack

- **Pure JavaScript**: No frameworks, no libraries
- **Chrome Extension APIs**: Manifest V3
- **Storage**: `chrome.storage.sync` & `chrome.storage.local`
- **Tab Management**: `chrome.tabs`, `chrome.tabGroups`, `chrome.alarms`, `chrome.sessions`
- **UI Design**: Glassmorphism
- **External API**: OpenWeatherMap

### No Build Process

This extension uses pure HTML/CSS/JS, no webpack, frameworks, or compilation needed.

**To modify code**:
1. Edit files
2. Visit `chrome://extensions/`
3. Click the refresh icon on the extension card
4. Open a new tab to see changes

---

## ❓ FAQ

### Bookmark import not working
- Ensure you've reloaded the extension at `chrome://extensions/`
- Check that bookmark permissions are granted
- Extension only imports from "Bookmarks Bar", not all bookmarks

### Tab suspension not working
- Check if tab suspension is enabled in settings
- Pinned tabs and active tabs never suspend
- Chrome system pages (chrome://) cannot be suspended
- Wait for the configured idle timeout (default 30 minutes)

### Tab management widget shows 0 tabs
- Background worker may need a moment to initialize
- Refresh the new tab page
- Check browser console for errors

### Weather not loading
- Check network connection
- Demo API key has limited requests - get your own at https://openweathermap.org/api
- Check browser console for API errors

### Tab groups not showing
- Ensure you're using a Chrome version that supports tab groups (89+)
- Check that `tabGroups` permission is granted
- Refresh the new tab page

---

## 📅 Version History

### v0.3.1 (Current)
- ✨ **Added Tab Group Persistence**
  - Save and restore tab groups
  - Cross-device sync for saved tab groups
  - Tree view for active and saved tab groups
  - One-click save, restore, delete operations
- 📚 **Improved Bookmark Management**
  - Separate display for Top Sites and Custom Bookmarks
  - Custom names for top sites
  - Improved edit and delete functionality
  - **Quick Add Bookmark**: Right-click or extension icon to instantly add current page
  - Duplicate detection prevents adding same URL twice
- 🎨 **UI Optimization**
  - Second screen sidebar for tab groups and bookmark tree
  - Improved content grid view
  - Better visual hierarchy

### v0.3.0
- ✨ Added comprehensive TabBro tab management features
- 🛌 Tab suspension with configurable idle timeout
- 🔍 Duplicate tab detector with auto-close
- 📊 Tab limiter to prevent tab overload
- ⏰ Auto-close with separate timeouts for primary/secondary tabs
- 🔄 Auto-refresh for specific URLs
- ⚡ One-click operations: reopen, suspend heavy, find duplicates
- 📌 Pin/unpin tabs with auto-close protection
- 🎛️ Tab management widget with real-time stats
- 🗑️ Removed timer and quick links widgets
- 📦 Added background Service Worker architecture

### v0.2.0
- ✨ Added Chrome bookmark import feature
- 📝 Added auto-save notes widget
- ⏱️ Added timer/pomodoro widget
- 🔗 Added quick links widget
- 🐛 Fixed bookmark import permission errors

### v0.1.0
- 🎉 Initial release
- 📚 Custom bookmark grid
- 🔍 Multi-search engine support
- 🕐 Real-time clock
- ✅ To-do widget
- 🌤️ Weather widget
- 🖼️ Custom wallpaper

---

## 🙏 Acknowledgments

- Weather data: [OpenWeatherMap](https://openweathermap.org/)
- Inspiration: Infinity Pro and TabBro extensions
- Built with pure JavaScript and Chrome Extension APIs

---

## 📄 License

This project is open source and available for personal and educational use.

---

<div align="center">

**[⬆ Back to Top](#harp-tab)**

Made with ❤️ using Vanilla JavaScript

</div>
