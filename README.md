# Harp Tab - Chrome New Tab Extension

A powerful new tab page replacement for Chrome with bookmarks, search, widgets, and **advanced tab management features**.

## Features

### Core Features
- **Custom Bookmarks Grid**: Visual grid of your favorite websites with favicons
- **Import Chrome Bookmarks**: One-click import from Chrome bookmark bar
- **Enhanced Search Bar**: Smart auto-complete with history, bookmarks, and tabs
- **Custom Search Engines**: Add unlimited custom engines with keyword shortcuts
- **Multiple Search Engines**: Choose between Google, Bing, or DuckDuckGo
- **Live Clock**: Always-on time display
- **Todos Widget**: Simple task management with completion tracking
- **Notes Widget**: Quick scratchpad with auto-save
- **Weather Widget**: Real-time weather with OpenWeatherMap API
- **Custom Wallpapers**: Upload your own background images
- **Settings Panel**: Configure all widgets, search engine, and tab management

### Advanced Tab Management (TabBro Features)

#### 🛌 Tab Suspender
- **Automatic memory management**: Suspends idle tabs to free up RAM and CPU
- **Configurable timeout**: Set custom idle time before suspension (default: 30 minutes)
- **Instant restoration**: Click suspended tab to restore immediately
- **Excluded URLs**: Prevent specific sites from being suspended
- **Visual indicator**: Suspended tabs show a clean placeholder page

#### 🔍 Duplicate Tab Detector
- **Automatic detection**: Finds and closes duplicate tabs as you browse
- **Manual scan**: "Find Duplicates" button to scan all open tabs
- **Smart handling**: Focuses existing tab instead of opening duplicates
- **Protects pinned tabs**: Never closes pinned tabs

#### 📊 Tab Limiter
- **Enforce tab limits**: Set maximum number of open tabs (5-100)
- **Auto-suspend oldest**: When limit reached, suspends least recently used tab
- **Exclude pinned tabs**: Pinned tabs don't count toward limit
- **Prevent tab creep**: Stop uncontrolled tab accumulation

#### ⏰ Auto-Close Idle Tabs
- **Configurable timeouts**: Different settings for main vs secondary tabs
- **Main tabs**: Close after 10 minutes of inactivity (configurable 1-60 min)
- **Secondary tabs**: Close after 1 minute of inactivity (configurable 1-60 min)
- **Smart tracking**: Distinguishes between active and background tabs
- **Respects pinned tabs**: Never auto-closes pinned tabs

#### 🔄 Auto-Refresh
- **Per-URL rules**: Set different refresh intervals for different sites
- **Background refresh**: Tabs refresh even when not active
- **Configurable intervals**: From 1 minute to hours
- **Perfect for dashboards**: Keep monitoring pages up-to-date

#### ⚡ One-Click Actions
- **Reopen Last Closed**: Restore recently closed tabs instantly
- **Suspend Heavy Tabs**: Find and suspend memory-hungry tabs
- **Find Duplicates**: Scan for and close duplicate URLs
- **Tab Statistics**: Real-time count of total and suspended tabs

#### 📌 Always Active Window
- **Pin important tabs**: Right-click to pin/unpin tabs
- **Protected from auto-close**: Pinned tabs never auto-close
- **Protected from limits**: Don't count toward tab limits
- **Persistent across sessions**: Stay pinned after restart

### Data Sync
- **Cross-device sync** via chrome.storage.sync:
  - Bookmarks
  - Todos
  - Notes
  - Settings (search engine, weather location, widget preferences)
  - Tab management settings
  - Maximum 100KB total
- **Local storage** for large data:
  - Wallpaper images
  - Weather cache (30-minute refresh)
  - Suspended tab URLs

## Installation

1. **Load the extension**:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)
   - Click "Load unpacked"
   - Select this directory (`chrome-newtab`)

2. **Test it**:
   - Open a new tab (Cmd+T on Mac, Ctrl+T on Windows)
   - You should see the new custom tab page

## Usage

### Settings
- Click the ⚙️ button (top-right) to open settings
- **Wallpaper**: Upload a custom background image or reset to default gradient
- **Bookmarks**: Click "Import from Chrome" to import bookmark bar bookmarks
- **Search Engine**: Choose between Google, Bing, or DuckDuckGo
- **Custom Search Engines**: Add your own search engines with:
  - Name (e.g., "YouTube")
  - Keyword (e.g., "yt")
  - URL template with {query} placeholder
  - Common examples:
    - YouTube: `https://youtube.com/results?search_query={query}`
    - GitHub: `https://github.com/search?q={query}`
    - Reddit: `https://reddit.com/search?q={query}`
    - Wikipedia: `https://en.wikipedia.org/wiki/{query}`
- **Weather Location**: Enter your city name (e.g., "New York", "Tokyo")
- **Widgets**: Toggle weather, todos, and notes widgets on/off
- **Tab Management**: Configure all TabBro features (see below)
- Click "Save Settings" to apply changes

### Tab Management Settings
- **Tab Suspender**: Enable/disable automatic suspension and set timeout (1-120 minutes)
- **Duplicate Detection**: Enable/disable automatic duplicate tab detection
- **Tab Limit**: Enable tab limit and set maximum tabs (5-100)
- **Auto-Close**: Enable idle tab closure with separate timeouts for main/secondary tabs

### Bookmarks
- Click "+ Add Bookmark" to add a new bookmark manually
- Enter name and URL
- Click on bookmarks to navigate
- Hover and click × to delete
- **Import**: Use settings (⚙️) → "Import from Chrome" to import from bookmark bar

### Search
- Type in the search bar and press Enter
- **Smart Auto-complete**: Type 2+ characters to see suggestions from:
  - ★ Your bookmarks
  - 🕐 Browse history (last 30 days)
  - 📑 Open tabs
- **Keyboard Navigation**:
  - ↑/↓ arrows to navigate suggestions
  - Enter to select
  - Esc to close
- **Custom Search Engines**: Add your own search engines with keywords
  - Example: Type "yt javascript tutorial" to search YouTube
  - Example: Type "gh react" to search GitHub
- **URL Detection**: URLs (containing `.`) navigate directly
- **Default Search**: Everything else uses your selected default engine

### Todos
- Type in the todos input and press Enter to add
- Click on a todo to mark it complete/incomplete

### Notes
- Click in the notes textarea to start typing
- Auto-saves after 2 seconds of inactivity
- Also saves when clicking away from the textarea

### Tab Management Widget
Located in the widgets section on the new tab page:

- **Tab Statistics**: View total tabs and suspended tabs count (updates every 5 seconds)
- **Find Duplicates**: Click to scan for duplicate tabs and close them
- **Suspend Heavy**: Click to suspend all idle tabs (5+ minutes inactive)
- **Reopen Last**: Click to restore the most recently closed tab

### Weather
- Shows current temperature, conditions, and weather icon
- Updates automatically every 30 minutes
- Change location in settings (⚙️ icon)
- Default location: London

## Permissions

This extension requires the following permissions:

- **storage**: Save bookmarks, todos, notes, settings
- **bookmarks**: Import Chrome bookmarks
- **tabs**: Tab management features (suspend, deduplicate, limit)
- **history**: Find frequently visited sites
- **alarms**: Schedule auto-refresh and periodic checks
- **sessions**: Restore recently closed tabs
- **notifications**: Alert for tab reminders

## Data Storage

- **Synced data** (via `chrome.storage.sync`):
  - Bookmarks
  - Todos
  - Notes
  - Settings (search engine, weather location, widget visibility)
  - Tab management settings
  - Maximum 100KB total
- **Local data** (via `chrome.storage.local`):
  - Wallpaper images (too large for sync)
  - Weather cache (refreshes every 30 minutes)
  - Suspended tab URLs

## Weather API

This extension uses the OpenWeatherMap API for weather data:
- Free tier: 60 calls/minute, 1,000,000 calls/month
- **Improved caching to prevent rate limits:**
  - Successful weather data cached for **60 minutes**
  - Failed requests (429 errors) cached for **2 hours**
  - This prevents excessive API calls when rate limited
- **Get your own API key:**
  1. Sign up at https://openweathermap.org/api
  2. Replace `WEATHER_API_KEY` in `newtab.js` (line ~592)
  3. The included demo key has limited requests and may be rate-limited

**Note:** If you see "Weather API rate limit exceeded", the extension will automatically stop trying for 2 hours to prevent wasting requests. Get your own free API key to avoid this issue.

## Development

### File Structure
```
chrome-newtab/
├── manifest.json    # Extension configuration & permissions
├── background.js    # Background service worker for tab management
├── newtab.html      # Main new tab page
├── styles.css       # All styling
├── newtab.js        # New tab page functionality
└── README.md        # This file
```

### Architecture
- **New Tab Page**: HTML/CSS/JS interface for bookmarks, search, widgets
- **Background Worker**: Service worker handling tab management, alarms, notifications
- **Communication**: Message passing between new tab page and background worker
- **Storage**: chrome.storage.sync for settings, chrome.storage.local for large data

### No Build Process
This extension uses vanilla HTML/CSS/JS. No webpack, no frameworks, no compilation.

To make changes:
1. Edit the files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the extension card
4. Open a new tab to see changes

### Technology Stack
- **Vanilla JavaScript**: No frameworks or libraries
- **Chrome Extension APIs**: Manifest V3
- **Storage**: chrome.storage.sync & chrome.storage.local
- **Tab Management**: chrome.tabs, chrome.alarms, chrome.sessions
- **Glassmorphism UI**: backdrop-filter, rgba transparency
- **OpenWeatherMap API**: Weather data

## Future Enhancements

Potential features for future versions:
- **Smart Reminders**: Set time-based reminders for specific URLs
- **Advanced Auto-Refresh**: UI to add/remove auto-refresh rules per URL
- **Tab Groups Integration**: Manage and restore tab groups
- **Keyboard shortcuts** for common actions
- **Custom search engine URLs**
- **More widget types** (calendar, RSS feeds, crypto prices, etc.)
- **Themes and color customization** (dark mode, color schemes)
- **Export/import** settings and bookmarks
- **Drag-and-drop** to reorder bookmarks and widgets
- **Background images** from Unsplash API
- **Tab session management**: Save and restore tab sessions
- **Memory usage reporting**: Show actual memory usage per tab
- **Tab search**: Quick search through open tabs

## Version History

### v3.0.0 (Current)
- ✨ Added comprehensive TabBro tab management features
- 🛌 Tab Suspender with configurable idle timeout
- 🔍 Duplicate tab detector with automatic closure
- 📊 Tab limiter to prevent tab overload
- ⏰ Auto-close idle tabs with separate main/secondary timeouts
- 🔄 Auto-refresh for specific URLs
- ⚡ One-click actions: reopen closed, suspend heavy, find duplicates
- 📌 Pin/unpin tabs with protection from auto-close
- 🎛️ Tab management widget with live statistics
- 🗑️ Removed Timer and Quick Links widgets
- 📦 Added background service worker architecture

### v2.0.0
- ✨ Added Import Chrome Bookmarks feature
- 📝 Added Notes widget with auto-save
- ⏱️ Added Timer/Pomodoro widget
- 🔗 Added Quick Links widget
- 🐛 Fixed bookmark import permission error

### v1.0.0
- 🎉 Initial release
- 📚 Custom bookmarks grid
- 🔍 Multi-search engine support
- 🕐 Live clock
- ✅ Todos widget
- 🌤️ Weather widget
- 🖼️ Custom wallpapers

## Troubleshooting

### Bookmark Import Not Working
- Make sure you've reloaded the extension at `chrome://extensions/` after installation
- Check that the bookmarks permission is granted
- The extension imports from "Bookmarks Bar" only, not all bookmarks

### Tab Suspender Not Working
- Check that Tab Suspender is enabled in settings
- Pinned tabs and active tabs are never suspended
- Chrome system pages (chrome://) cannot be suspended
- Wait for the configured idle timeout (default: 30 minutes)

### Tab Management Widget Shows 0 Tabs
- The background worker may need a moment to initialize
- Refresh the new tab page
- Check browser console for errors

### Weather Not Loading
- Check your internet connection
- The demo API key has limited requests - get your own at https://openweathermap.org/api
- Check browser console for API errors

## Credits

- Weather data: [OpenWeatherMap](https://openweathermap.org/)
- Inspired by Infinity Pro and TabBro extensions
- Built with vanilla JavaScript and Chrome Extension APIs

## License

This project is open source and available for personal and educational use.
