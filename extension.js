const vscode = require("vscode");

// ── Completion data ──────────────────────────────────────────────────────────

const ZOUI_METHODS = [
  {
    label: "addTab",
    signature: "addTab(name, icon?)",
    returns: "string (tab name)",
    doc: "Add a sidebar navigation tab.\n\n**name** — Tab label and lookup key used in all `add*` calls.\n**icon** — Optional SVG string, image URL, emoji, or `null` for a built-in icon.\n\n**Returns** the tab name so you can pass it directly to `add*` methods.",
    snippet: "addTab(${1:name}, ${2:null})",
  },
  {
    label: "switchTab",
    signature: "switchTab(name)",
    doc: "Programmatically switch the visible content panel to the tab with the given name.",
    snippet: "switchTab(${1:name})",
  },
  {
    label: "setTabBadge",
    signature: "setTabBadge(tab, value)",
    doc: "Set a red numeric badge on a sidebar tab button.\n\n**value** — Badge text string. Pass `null` to remove the badge.",
    snippet: "setTabBadge(${1:tab}, ${2:value})",
  },
  {
    label: "setVersion",
    signature: "setVersion(v)",
    doc: "Update the version string shown in the header badge.",
    snippet: "setVersion(${1:'1.0.0'})",
  },
  {
    label: "toggleMinimize",
    signature: "toggleMinimize()",
    doc: "Toggle the panel between its full size and a collapsed header-only state.",
    snippet: "toggleMinimize()",
  },
  {
    label: "setToggleKey",
    signature: "setToggleKey(key?)",
    doc: "Bind a keyboard key that toggles the panel open/minimized. Calling again replaces the old binding.\n\n**key** — Default `\"Insert\"`.",
    snippet: "setToggleKey(${1:'Insert'})",
  },
  {
    label: "addHeader",
    signature: "addHeader(tab, text)",
    doc: "Add an uppercase section-header label inside a tab or collapsible.\n\nAlso indexed by the global search.",
    snippet: "addHeader(${1:tab}, ${2:'Section'})",
  },
  {
    label: "addDivider",
    signature: "addDivider(tab)",
    doc: "Add a horizontal rule divider line inside a tab or collapsible.",
    snippet: "addDivider(${1:tab})",
  },
  {
    label: "addText",
    signature: "addText(tab, text, tip?)",
    doc: "Add a text block inside a tab or collapsible.\n\n**tip** — When `true`, renders as a styled info callout with a blue left border instead of plain text.",
    snippet: "addText(${1:tab}, ${2:'text'}, ${3:false})",
  },
  {
    label: "addToggle",
    signature: "addToggle(tab, label, def, callback, opts?)",
    doc: "Add an on/off toggle row.\n\n**def** — Initial boolean state.\n**callback** — `(boolean) => void` — called when the user flips the switch.\n**opts** — `{ persist: 'cacheKey' }` — cache the value across sessions.",
    snippet: "addToggle(${1:tab}, ${2:'Label'}, ${3:false}, ${4:(v) => { $5 }})",
  },
  {
    label: "addSlider",
    signature: "addSlider(tab, label, min, max, value, callback, opts?)",
    doc: "Add a range slider with a live value readout.\n\n**callback** — `(number) => void`.\n**opts** — `{ persist: 'cacheKey' }`.",
    snippet: "addSlider(${1:tab}, ${2:'Label'}, ${3:0}, ${4:100}, ${5:50}, ${6:(v) => { $7 }})",
  },
  {
    label: "addButton",
    signature: "addButton(tab, label, callback, secondary?)",
    doc: "Add a single button.\n\n**secondary** — When `true`, uses the ghost/outline button style.",
    snippet: "addButton(${1:tab}, ${2:'Click me'}, ${3:() => { $4 }}, ${5:false})",
  },
  {
    label: "addButtonRow",
    signature: "addButtonRow(tab, buttons)",
    doc: "Add a horizontal row of buttons in one call.\n\n**buttons** — Array of `[label, callback, secondary?]` tuples.",
    snippet: "addButtonRow(${1:tab}, [\n\t[${2:'Button 1'}, ${3:() => { $4 }}],\n\t[${5:'Button 2'}, ${6:() => { $7 }}, true],\n])",
  },
  {
    label: "addTextbox",
    signature: "addTextbox(tab, label, placeholder, callback, defaultValue?, opts?)",
    doc: "Add a text input field.\n\n**callback** — `(string) => void` — fired on every keystroke.\n**defaultValue** — Pre-filled text (default `\"\"`).\n**opts** — `{ persist: 'cacheKey' }`.",
    snippet: "addTextbox(${1:tab}, ${2:'Label'}, ${3:'Placeholder...'}, ${4:(v) => { $5 }}, ${6:''})",
  },
  {
    label: "addSelect",
    signature: "addSelect(tab, label, options, callback, opts?)",
    returns: "SelectController",
    doc: "Add a dropdown select.\n\n**options** — `Array<{ value, label }>`.\n**callback** — `(value) => void`.\n**opts** — `{ persist: 'cacheKey' }`.\n\n**Returns** a `SelectController`:\n- `.addOption(value, label)` — append an option\n- `.removeOption(value)` — remove an option by value\n- `.clear()` — remove all options\n- `.getValue()` / `.setValue(v)` — get/set selection\n- `.element` — the raw `<select>` DOM element",
    snippet: "addSelect(${1:tab}, ${2:'Label'}, [\n\t{ value: ${3:'a'}, label: ${4:'Option A'} },\n], ${5:(v) => { $6 }})",
  },
  {
    label: "addSearchList",
    signature: "addSearchList(tab, label, items, callback, opts?)",
    returns: "SearchListController",
    doc: "Add a filterable list of selectable items.\n\n**items** — `string[]` initial option list.\n**callback** — `(selectedLabel) => void`.\n**opts** — `{ persist: 'cacheKey' }`.\n\n**Returns** a `SearchListController`:\n- `.addItem(label)` / `.removeItem(label)` / `.clear()`\n- `.getValue()` / `.setValue(label)` — get/set selection\n- `.value` — readable/writable shorthand",
    snippet: "addSearchList(${1:tab}, ${2:'Label'}, [${3:'Item 1'}, ${4:'Item 2'}], ${5:(v) => { $6 }})",
  },
  {
    label: "addVersionSwitcher",
    signature: "addVersionSwitcher(tab, label, versions, current, callback)",
    doc: "Add a row of pill buttons, one per version string. Clicking a pill also updates the header badge.\n\n**versions** — `string[]` e.g. `['1.0.0', '1.1.0']`.\n**current** — The initially active version string.\n**callback** — `(versionString) => void`.",
    snippet: "addVersionSwitcher(${1:tab}, ${2:'Version'}, [${3:'1.0.0'}, ${4:'2.0.0'}], ${5:'1.0.0'}, ${6:(v) => { $7 }})",
  },
  {
    label: "addCollapsible",
    signature: "addCollapsible(tab, label, open?, opts?)",
    returns: "string (collKey)",
    doc: "Add a collapsible section. Pass the returned `collKey` as the first argument to any `add*` method to place content inside it.\n\n**open** — Default `true`.\n**opts** — `{ persist: 'cacheKey' }`.\n\n**Returns** a `collKey` string.",
    snippet: "addCollapsible(${1:tab}, ${2:'Section'}, ${3:true})",
  },
  {
    label: "addNumberInput",
    signature: "addNumberInput(tab, label, min, max, step, value, callback, opts?)",
    doc: "Add a number input field with min/max/step clamping.\n\n**callback** — `(number) => void`.\n**opts** — `{ persist: 'cacheKey' }`.",
    snippet: "addNumberInput(${1:tab}, ${2:'Label'}, ${3:0}, ${4:100}, ${5:1}, ${6:50}, ${7:(v) => { $8 }})",
  },
  {
    label: "addProgressBar",
    signature: "addProgressBar(tab, label, value?, max?)",
    returns: "{ setValue(v), setMax(m) }",
    doc: "Add a progress bar.\n\n**value** — Initial value (default `0`).\n**max** — Maximum value (default `100`).\n\n**Returns** `{ setValue(v), setMax(m) }` for live updates.",
    snippet: "addProgressBar(${1:tab}, ${2:'Label'}, ${3:0}, ${4:100})",
  },
  {
    label: "addKeybind",
    signature: "addKeybind(tab, label, defaultKey, callback, opts?)",
    doc: "Add a keybind row. The user can click the button then press any key to rebind.\n\n**defaultKey** — e.g. `'Insert'`, `'F5'`.\n**callback** — `(key: string) => void`.\n**opts** — `{ persist: 'cacheKey' }`.",
    snippet: "addKeybind(${1:tab}, ${2:'Label'}, ${3:'Insert'}, ${4:(key) => { $5 }})",
  },
  {
    label: "addColorPicker",
    signature: "addColorPicker(tab, label, defaultColor, callback, opts?)",
    returns: "{ getValue(), setValue(v) }",
    doc: "Add a color picker row with a swatch button.\n\n**defaultColor** — CSS hex string e.g. `'#5865f2'`.\n**callback** — `(colorString) => void`.\n**opts** — `{ persist: 'cacheKey' }`.\n\n**Returns** `{ getValue(), setValue(v) }`.",
    snippet: "addColorPicker(${1:tab}, ${2:'Label'}, ${3:'#5865f2'}, ${4:(color) => { $5 }})",
  },
  {
    label: "addRadioGroup",
    signature: "addRadioGroup(tab, label, options, defaultVal, callback, opts?)",
    doc: "Add a group of radio buttons.\n\n**options** — `Array<{ value, label }>`.\n**defaultVal** — Initially selected value.\n**callback** — `(value) => void`.\n**opts** — `{ persist: 'cacheKey' }`.",
    snippet: "addRadioGroup(${1:tab}, ${2:'Label'}, [\n\t{ value: ${3:'a'}, label: ${4:'Option A'} },\n\t{ value: ${5:'b'}, label: ${6:'Option B'} },\n], ${7:'a'}, ${8:(v) => { $9 }})",
  },
  {
    label: "addTag",
    signature: "addTag(tab, label, text, color?)",
    returns: "{ update(text), setColor(c) }",
    doc: "Add a status chip / colored tag.\n\n**text** — The chip display text.\n**color** — Hex accent color (default `'#5865f2'`).\n\n**Returns** `{ update(text), setColor(c) }` for live updates.",
    snippet: "addTag(${1:tab}, ${2:'Label'}, ${3:'Active'}, ${4:'#23a559'})",
  },
  {
    label: "toast",
    signature: "toast(message, type?, duration?)",
    returns: "{ update(msg), setType(type), dismiss() }",
    doc: "Show a toast notification.\n\n**type** — `'info' | 'success' | 'warning' | 'error'` (default `'info'`).\n**duration** — Auto-dismiss ms (default `3000`). Pass `0` to disable auto-dismiss.\n\n**Returns** a live handle: `{ update(msg), setType(type), dismiss() }`.",
    snippet: "toast(${1:'Message'}, ${2:'info'}, ${3:3000})",
  },
  {
    label: "confirm",
    signature: "confirm(message, onConfirm, onCancel?)",
    returns: "{ update(msg), setType(type), dismiss() }",
    doc: "Show a confirmation popup with Confirm / Cancel buttons.\n\nEnter = confirm, Escape = cancel.\n\n**Returns** a live handle: `{ update(msg), setType(type), dismiss() }`.",
    snippet: "confirm(${1:'Are you sure?'}, ${2:() => { $3 }}, ${4:() => { $5 }})",
  },
  {
    label: "input",
    signature: "input(message, onConfirm, onCancel?, placeholder?, defaultValue?)",
    returns: "{ update(msg), setType(type), dismiss() }",
    doc: "Show an input popup with a text field. Auto-focused. Enter = confirm, Escape = cancel.\n\n**onConfirm** — `(value: string) => void`.\n\n**Returns** a live handle: `{ update(msg), setType(type), dismiss() }`.",
    snippet: "input(${1:'Enter a value'}, ${2:(v) => { $3 }}, ${4:null}, ${5:'Placeholder...'})",
  },
];

const ZOUI_POPUP_METHODS = [
  {
    label: "toast",
    signature: "ZOUIPopup#toast(message, type?, duration?)",
    returns: "{ update(msg), setType(type), dismiss() }",
    doc: "Show a toast notification.\n\n**type** — `'info' | 'success' | 'warning' | 'error'` (default `'info'`).\n**duration** — Auto-dismiss ms (default `3000`). Pass `0` for manual-only dismiss.\n\nMax 5 live toasts — the oldest is dismissed when the limit is reached.\n\n**Returns** a live handle: `{ update(msg), setType(type), dismiss() }`.",
    snippet: "toast(${1:'Message'}, ${2:'info'}, ${3:3000})",
  },
  {
    label: "confirm",
    signature: "ZOUIPopup#confirm(message, onConfirm, onCancel?)",
    returns: "{ update(msg), setType(type), dismiss() }",
    doc: "Show a confirmation popup. Enter = confirm, Escape = cancel.\n\n**Returns** a live handle: `{ update(msg), setType(type), dismiss() }`.",
    snippet: "confirm(${1:'Are you sure?'}, ${2:() => { $3 }}, ${4:null})",
  },
  {
    label: "input",
    signature: "ZOUIPopup#input(message, onConfirm, onCancel?, placeholder?, defaultValue?)",
    returns: "{ update(msg), setType(type), dismiss() }",
    doc: "Show an input popup with a focused text field. Enter = confirm, Escape = cancel.\n\n**onConfirm** — `(value: string) => void`.\n\n**Returns** a live handle: `{ update(msg), setType(type), dismiss() }`.",
    snippet: "input(${1:'Prompt'}, ${2:(v) => { $3 }}, ${4:null}, ${5:'Placeholder...'})",
  },
];

const ZOUI_CACHE_METHODS = [
  {
    label: "get",
    signature: "ZOUICache#get(key, fallback)",
    doc: "Synchronous read from the in-memory mirror.\n\nReturns `fallback` when `key` is not present.",
    snippet: "get(${1:key}, ${2:fallback})",
  },
  {
    label: "set",
    signature: "ZOUICache#set(key, value)",
    doc: "Synchronous write to the in-memory mirror. Also persists asynchronously to the Web Cache API.",
    snippet: "set(${1:key}, ${2:value})",
  },
  {
    label: "delete",
    signature: "ZOUICache#delete(key)",
    doc: "Remove a key from both the in-memory mirror and CacheStorage.",
    snippet: "delete(${1:key})",
  },
  {
    label: "clear",
    signature: "ZOUICache#clear()",
    doc: "Remove all entries from both the in-memory mirror and CacheStorage.",
    snippet: "clear()",
  },
];

// ── Hover provider ───────────────────────────────────────────────────────────

function buildHoverDocs(method) {
  const md = new vscode.MarkdownString();
  md.isTrusted = true;
  md.appendCodeblock(method.signature, "typescript");
  if (method.returns) {
    md.appendMarkdown(`\n**Returns:** \`${method.returns}\`\n\n`);
  }
  md.appendMarkdown(`\n${method.doc}`);
  return new vscode.Hover(md);
}

const ZOUI_HOVER_MAP = Object.fromEntries(ZOUI_METHODS.map(m => [m.label, m]));
const POPUP_HOVER_MAP = Object.fromEntries(ZOUI_POPUP_METHODS.map(m => [m.label, m]));
const CACHE_HOVER_MAP = Object.fromEntries(ZOUI_CACHE_METHODS.map(m => [m.label, m]));

// ── Constructor completions ──────────────────────────────────────────────────

const CLASS_COMPLETIONS = [
  {
    label: "new ZOUI",
    kind: vscode.CompletionItemKind.Constructor,
    detail: "ZOUI(container, title?, version?)",
    doc: "Create a ZOUI panel.\n\n**container** — DOM element to mount the UI into.\n**title** — Title shown in the header bar (default `'ZOUI'`).\n**version** — Version string shown in the header badge (default `'1.0.0'`).",
    insert: "new ZOUI(${1:container}, ${2:'My Script'}, ${3:'1.0.0'})",
  },
  {
    label: "new ZOUIPopup",
    kind: vscode.CompletionItemKind.Constructor,
    detail: "ZOUIPopup()",
    doc: "Create a standalone popup/toast system. Can also be accessed via `zoui.popup` on any ZOUI instance.",
    insert: "new ZOUIPopup()",
  },
  {
    label: "new ZOUICache",
    kind: vscode.CompletionItemKind.Constructor,
    detail: "ZOUICache(namespace)",
    doc: "Web Cache API persistence with an in-memory mirror for sync reads. Falls back when CacheStorage is unavailable.\n\n**namespace** — String key to isolate this cache from others.",
    insert: "new ZOUICache(${1:'my-namespace'})",
  },
];

// ── Extension activate ───────────────────────────────────────────────────────

function activate(context) {

  // ── Hover: ZOUI instance methods ──────────────────────────────────────────
  const zoHover = vscode.languages.registerHoverProvider("javascript", {
    provideHover(doc, pos) {
      const range = doc.getWordRangeAtPosition(pos, /\w+/);
      if (!range) return;
      const word = doc.getText(range);

      // Check if the call looks like <expr>.<word>(
      const lineText = doc.lineAt(pos).text;
      const charBefore = lineText.charAt(range.start.character - 1);
      if (charBefore !== ".") return;

      if (ZOUI_HOVER_MAP[word]) return buildHoverDocs(ZOUI_HOVER_MAP[word]);
      if (POPUP_HOVER_MAP[word]) return buildHoverDocs(POPUP_HOVER_MAP[word]);
      if (CACHE_HOVER_MAP[word]) return buildHoverDocs(CACHE_HOVER_MAP[word]);
    },
  });

  // ── Hover: class constructors ─────────────────────────────────────────────
  const classHover = vscode.languages.registerHoverProvider("javascript", {
    provideHover(doc, pos) {
      const range = doc.getWordRangeAtPosition(pos, /ZOUI(?:Popup|Cache)?/);
      if (!range) return;
      const word = doc.getText(range);
      const found = CLASS_COMPLETIONS.find(c => c.label === `new ${word}`);
      if (!found) return;
      const md = new vscode.MarkdownString();
      md.isTrusted = true;
      md.appendCodeblock(found.detail, "typescript");
      md.appendMarkdown(`\n${found.doc}`);
      return new vscode.Hover(md);
    },
  });

  // ── Completion: ZOUI instance methods ────────────────────────────────────
  const methodCompletion = vscode.languages.registerCompletionItemProvider(
    "javascript",
    {
      provideCompletionItems(doc, pos) {
        const linePrefix = doc.lineAt(pos).text.slice(0, pos.character);
        // Trigger on any <ident>.<partial>
        if (!/\w+\.\w*$/.test(linePrefix)) return;

        return ZOUI_METHODS.map(m => {
          const item = new vscode.CompletionItem(m.label, vscode.CompletionItemKind.Method);
          item.detail = m.signature + (m.returns ? ` → ${m.returns}` : "");
          const md = new vscode.MarkdownString();
          md.isTrusted = true;
          if (m.returns) md.appendMarkdown(`**Returns:** \`${m.returns}\`\n\n`);
          md.appendMarkdown(m.doc);
          item.documentation = md;
          item.insertText = new vscode.SnippetString(m.snippet);
          item.sortText = `0_${m.label}`;
          return item;
        });
      },
    },
    "."
  );

  // ── Completion: constructors ──────────────────────────────────────────────
  const constructorCompletion = vscode.languages.registerCompletionItemProvider(
    "javascript",
    {
      provideCompletionItems(doc, pos) {
        const linePrefix = doc.lineAt(pos).text.slice(0, pos.character);
        if (!/new\s+\w*$/.test(linePrefix)) return;

        return CLASS_COMPLETIONS.map(c => {
          const item = new vscode.CompletionItem(
            c.label.replace("new ", ""),
            vscode.CompletionItemKind.Constructor
          );
          item.detail = c.detail;
          const md = new vscode.MarkdownString();
          md.isTrusted = true;
          md.appendMarkdown(c.doc);
          item.documentation = md;
          item.insertText = new vscode.SnippetString(c.insert);
          item.sortText = `0_${c.label}`;
          return item;
        });
      },
    },
    " "
  );

  // ── Completion: popup handle methods ─────────────────────────────────────
  const popupHandleCompletion = vscode.languages.registerCompletionItemProvider(
    "javascript",
    {
      provideCompletionItems(doc, pos) {
        const linePrefix = doc.lineAt(pos).text.slice(0, pos.character);
        if (!/\w+\.\w*$/.test(linePrefix)) return;

        return ZOUI_POPUP_METHODS.map(m => {
          const item = new vscode.CompletionItem(m.label, vscode.CompletionItemKind.Method);
          item.detail = m.signature + (m.returns ? ` → ${m.returns}` : "");
          const md = new vscode.MarkdownString();
          md.isTrusted = true;
          if (m.returns) md.appendMarkdown(`**Returns:** \`${m.returns}\`\n\n`);
          md.appendMarkdown(m.doc);
          item.documentation = md;
          item.insertText = new vscode.SnippetString(m.snippet);
          item.sortText = `1_${m.label}`;
          return item;
        });
      },
    },
    "."
  );

  // ── Completion: ZOUICache methods ─────────────────────────────────────────
  const cacheCompletion = vscode.languages.registerCompletionItemProvider(
    "javascript",
    {
      provideCompletionItems(doc, pos) {
        const linePrefix = doc.lineAt(pos).text.slice(0, pos.character);
        if (!/\w+\.\w*$/.test(linePrefix)) return;

        return ZOUI_CACHE_METHODS.map(m => {
          const item = new vscode.CompletionItem(m.label, vscode.CompletionItemKind.Method);
          item.detail = m.signature;
          const md = new vscode.MarkdownString();
          md.isTrusted = true;
          md.appendMarkdown(m.doc);
          item.documentation = md;
          item.insertText = new vscode.SnippetString(m.snippet);
          item.sortText = `2_${m.label}`;
          return item;
        });
      },
    },
    "."
  );

  context.subscriptions.push(
    zoHover,
    classHover,
    methodCompletion,
    constructorCompletion,
    popupHandleCompletion,
    cacheCompletion
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
