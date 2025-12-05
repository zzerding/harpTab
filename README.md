# Harp Tab - Chrome New Tab Extension

A clean, customizable new tab page replacement for Chrome with bookmarks, search, and widgets.

## Features

- **Custom Bookmarks Grid**: Visual grid of your favorite websites with favicons
- **Multiple Search Engines**: Choose between Google, Bing, or DuckDuckGo
- **Live Clock**: Always-on time display
- **Todos Widget**: Simple task management with completion tracking
- **Weather Widget**: Real-time weather with OpenWeatherMap API
- **Custom Wallpapers**: Upload your own background images
- **Settings Panel**: Configure search engine, location, and widget visibility
- **Sync Support**: All settings and data sync across devices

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
- **Search Engine**: Choose between Google, Bing, or DuckDuckGo
- **Weather Location**: Enter your city name (e.g., "New York", "Tokyo")
- **Widgets**: Toggle weather and todos widgets on/off
- Click "Save Settings" to apply changes

### Bookmarks
- Click "+ Add Bookmark" to add a new bookmark
- Enter name and URL
- Click on bookmarks to navigate
- Hover and click × to delete

### Search
- Type in the search bar and press Enter
- URLs (containing `.`) navigate directly
- Everything else searches using your selected search engine

### Todos
- Type in the todos input and press Enter to add
- Click on a todo to mark it complete/incomplete

### Weather
- Shows current temperature, conditions, and weather icon
- Updates automatically every 30 minutes
- Change location in settings (⚙️ icon)
- Default location: London

## Data Storage

- **Synced data** (via `chrome.storage.sync`):
  - Bookmarks
  - Todos
  - Settings (search engine, weather location, widget visibility)
  - Maximum 100KB total
- **Local data** (via `chrome.storage.local`):
  - Wallpaper images (too large for sync)
  - Weather cache (refreshes every 30 minutes)

## Weather API

This extension uses the OpenWeatherMap API for weather data:
- Free tier: 60 calls/minute, 1,000,000 calls/month
- Weather data cached for 30 minutes to minimize API calls
- **Get your own API key**:
  1. Sign up at https://openweathermap.org/api
  2. Replace `WEATHER_API_KEY` in `newtab.js` line 361
  3. The included demo key has limited requests

## Development

### File Structure
```
chrome-newtab/
├── manifest.json    # Extension configuration
├── newtab.html      # Main new tab page
├── styles.css       # All styling
├── newtab.js        # All functionality
└── README.md        # This file
```

### No Build Process
This extension uses vanilla HTML/CSS/JS. No webpack, no frameworks, no compilation.

To make changes:
1. Edit the files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the extension card
4. Open a new tab to see changes

## Future Enhancements

Potential features for future versions:
- Keyboard shortcuts for common actions
- Import existing Chrome bookmarks
- Custom search engine URLs
- More widget types (notes, calendar, RSS feeds)
- Themes and color customization
- Export/import settings and bookmarks
