# VocaFolders 📁

> Stop losing track of websites you care about. VocaFolders lets you instantly save any page and organize your links into labeled folders — like AI Tools, Work, or Shopping. Everything is stored locally on your device, so it's fast, private, and works completely offline. No sign-up required.

---

## Features

- **Save any page in one click** — instantly capture the current tab's title, URL, and favicon
- **Organize into folders** — create named folders with custom emojis (📁 AI Tools, 🎮 Gaming, 💼 Work, etc.)
- **Search your links** — quickly find any saved link across all folders
- **Recent saves** — see your 5 latest saved links at a glance
- **Fully offline & private** — no account, no cloud, no tracking
- **Lightweight** — no background scripts, zero impact on browsing speed

---

## Installation

### From the Chrome Web Store *(coming soon)*
Click **Add to Chrome** on the store listing page.

### Manual Installation (Developer Mode)
1. Download and unzip the extension folder
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer Mode** (toggle in the top right)
4. Click **Load unpacked** and select the unzipped `vocafolders` folder
5. The extension icon will appear in your toolbar

> Works on Chrome, Edge, and Brave.

---

## How to Use

**Saving a link**
1. Visit any website you want to save
2. Click the VocaFolders icon in your toolbar
3. Select a folder from the dropdown
4. Click **Save to Folder**

**Creating a folder**
1. Click the 📁 button in the top right of the popup
2. Pick an emoji and give your folder a name
3. Click **Create**

**Managing links**
- Open the **Folders** tab to see all your folders and links
- Hover over a link to reveal **open** (↗) and **delete** (✕) actions
- Use the 🔍 search to find links across all folders

---

## Privacy

VocaFolders stores all your data locally on your device using Chrome's `storage.local` API. Nothing is ever sent to any server. No analytics, no telemetry, no ads.

---

## File Structure

```
vocafolders/
├── manifest.json       # Extension config (Manifest V3)
├── popup.html          # Extension UI
├── popup.js            # All logic (storage, rendering, events)
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## Roadmap

- [ ] Chrome Web Store listing
- [ ] Import / export folders as JSON
- [ ] Cross-device sync (`storage.sync`)
- [ ] Drag and drop to reorder links and folders
- [ ] Firefox support

---

## Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

---

## License

MIT License — free to use, modify, and distribute.

---

*Built with ❤️ — lightweight by design.*
