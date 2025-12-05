# Harp Tab - Chrome New Tab Extension

A clean, customizable new tab page replacement for Chrome with bookmarks, search, and widgets.

## Features

- **Custom Bookmarks Grid**: Visual grid of your favorite websites with favicons
- **Search Bar**: Quick search Google or navigate directly to URLs
- **Live Clock**: Always-on time display
- **Todos Widget**: Simple task management
- **Weather Widget**: (Coming soon)
- **Custom Wallpapers**: Set your own background images

## Installation

1. **Create placeholder icons** (temporary - you can replace with real icons later):
   - Open any image editor or use an online tool
   - Create 3 square PNG images: 16x16px, 48x48px, and 128x128px
   - Name them `icon16.png`, `icon48.png`, and `icon128.png`
   - Save them in this directory

   OR remove the `icons` section from `manifest.json` (lines 10-14)

2. **Load the extension**:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)
   - Click "Load unpacked"
   - Select this directory (`chrome-newtab`)

3. **Test it**:
   - Open a new tab (Cmd+T on Mac, Ctrl+T on Windows)
   - You should see the new custom tab page

## Usage

### Bookmarks
- Click "+ Add Bookmark" to add a new bookmark
- Enter name and URL
- Click on bookmarks to navigate
- Hover and click × to delete

### Search
- Type in the search bar and press Enter
- URLs (containing `.`) navigate directly
- Everything else searches Google

### Todos
- Type in the todos input and press Enter to add
- Click on a todo to mark it complete/incomplete

### Wallpaper
- Custom wallpaper support via chrome.storage (UI coming soon)
- For now, edit the gradient in `styles.css` line 23

## Data Storage

- Bookmarks and todos sync across devices via `chrome.storage.sync`
- Wallpapers stored locally via `chrome.storage.local` (too large for sync)
- Maximum 100KB for synced data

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

## Coming Soon

- Weather widget with real API integration
- Wallpaper picker UI
- Settings panel
- Multiple search engine options
- Keyboard shortcuts
- Import bookmarks from Chrome
