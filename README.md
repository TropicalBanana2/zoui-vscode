# ZOUI Support for VS Code

Full IntelliSense, hover documentation, and code snippets for **[ZOUI](https://github.com/TropicalBanana2/ZOUI)** — the Discord-style UI library for zombs.io userscripts.

---

## Features

### Hover Documentation

Hover over any ZOUI method to see its full signature, parameter descriptions, return type, and usage notes — without leaving the editor.

![Hover docs example](https://raw.githubusercontent.com/TropicalBanana2/zoui-vscode/main/images/hover.png)

### IntelliSense Completions

Type `.` after any ZOUI instance to get completions for every method, with inline docs and snippet tab-stops for all arguments.

Covers all three ZOUI classes:

| Class | Methods |
|---|---|
| `ZOUI` | `addTab`, `addToggle`, `addSlider`, `addButton`, `addButtonRow`, `addTextbox`, `addSelect`, `addSearchList`, `addCollapsible`, `addNumberInput`, `addProgressBar`, `addKeybind`, `addColorPicker`, `addRadioGroup`, `addTag`, `addVersionSwitcher`, `addHeader`, `addDivider`, `addText`, `toast`, `confirm`, `input`, `switchTab`, `setTabBadge`, `setVersion`, `toggleMinimize`, `setToggleKey` |
| `ZOUIPopup` | `toast`, `confirm`, `input` |
| `ZOUICache` | `get`, `set`, `delete`, `clear` |

### Constructor Completions

Type `new ZOUI`, `new ZOUIPopup`, or `new ZOUICache` to get a pre-filled constructor snippet with all parameters.

### 20+ Code Snippets

Snippets are available via prefix in any `.js` file:

| Prefix | Inserts |
|---|---|
| `zoui` | Full boilerplate — panel, tab, header, toggle, toggle key |
| `zoui-tab` | `addTab(...)` |
| `zoui-toggle` | `addToggle(...)` with persistence |
| `zoui-slider` | `addSlider(...)` with persistence |
| `zoui-button` | `addButton(...)` |
| `zoui-btnrow` | `addButtonRow([...])` |
| `zoui-select` | `addSelect(...)` with persistence |
| `zoui-searchlist` | `addSearchList(...)` |
| `zoui-collapsible` | `addCollapsible(...)` + a child toggle |
| `zoui-number` | `addNumberInput(...)` |
| `zoui-progress` | `addProgressBar(...)` + `.setValue()` |
| `zoui-keybind` | `addKeybind(...)` with persistence |
| `zoui-color` | `addColorPicker(...)` with persistence |
| `zoui-radio` | `addRadioGroup(...)` with persistence |
| `zoui-tag` | `addTag(...)` |
| `zoui-toast` | `ui.toast(...)` |
| `zoui-confirm` | `ui.confirm(...)` |
| `zoui-input` | `ui.input(...)` |
| `zoui-popup` | Standalone `ZOUIPopup` instance |
| `zoui-cache` | Standalone `ZOUICache` instance |

---

## Quick Start

```js
// Type "zoui" and press Tab for the full boilerplate, or build manually:

const ui = new ZOUI(container, 'My Script', '1.0.0');

const main = ui.addTab('Main');

ui.addHeader(main, 'Combat');
ui.addToggle(main, 'Auto Attack', false, (v) => {
    // runs when the user flips the switch
}, { persist: 'autoAttack' });

ui.addSlider(main, 'Speed', 1, 10, 5, (v) => {
    speed = v;
}, { persist: 'speed' });

ui.addButton(main, 'Reset', () => {
    ui.toast('Settings reset!', 'success');
});

ui.setToggleKey('Insert');
```

---

## Persistence

Any `add*` method that accepts an `opts` parameter supports `{ persist: 'uniqueKey' }`. The value is saved to the Web Cache API and automatically restored on the next page load — no extra code needed.

```js
// This toggle remembers its state across sessions automatically
ui.addToggle(tab, 'Dark Mode', false, (v) => { applyTheme(v); }, { persist: 'darkMode' });
```

---

## Collapsible Sections

`addCollapsible` returns a `collKey` you pass as the first argument to any `add*` call to nest content inside it:

```js
const section = ui.addCollapsible(tab, 'Advanced', true, { persist: 'advancedOpen' });
ui.addNumberInput(section, 'Tick Rate', 1, 60, 1, 20, (v) => { tickRate = v; });
ui.addColorPicker(section, 'ESP Color', '#5865f2', (c) => { espColor = c; });
```

---

## Return Values

Several methods return live controllers:

```js
// Progress bar
const bar = ui.addProgressBar(tab, 'XP', 0, 1000);
bar.setValue(450);

// Select dropdown
const sel = ui.addSelect(tab, 'Weapon', [...], (v) => {});
sel.addOption('sword', 'Sword');
sel.setValue('sword');

// Tag / status chip
const tag = ui.addTag(tab, 'Connection', 'Online', '#23a559');
tag.update('Offline');
tag.setColor('#ed4245');

// Toast handle
const t = ui.toast('Connecting...', 'info', 0);
t.update('Connected!');
t.setType('success');
setTimeout(() => t.dismiss(), 2000);
```

---

## About ZOUI

ZOUI is a Discord-style settings panel library for zombs.io userscripts. It provides a complete UI toolkit — tabs, toggles, sliders, dropdowns, search lists, color pickers, keybind rows, toasts, confirmation dialogs, and more — all styled to match Discord's dark theme.

- **Repo:** [TropicalBanana2/ZOUI](https://github.com/TropicalBanana2/ZOUI)
- **License:** MIT

---

## Extension License

MIT
