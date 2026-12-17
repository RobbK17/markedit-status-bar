# markedit-status-bar

A status bar for [MarkEdit](https://github.com/MarkEdit-app/MarkEdit), laid out like the bar in a current VS Code window: one row across the bottom of the editor, file on the left, document details on the right.

| Side | Item | Action |
| --- | --- | --- |
| Left | File name, or Untitled | Reveals the file in Finder |
| Left | Read-only, when the editor is locked | |
| Right | Line and column | Go to Line |
| Right | Selection, when text is selected | |
| Right | Words and lines | |
| Right | Indent and line ending (LF / CRLF) | |
| Right | Markdown | |

Word counts treat each CJK character as a word and keep contractions such as "it's" as one word. The bar follows the editor's light and dark theme.

**Extensions → Status Bar** hides and shows the bar. **Extensions → Go to Line…** jumps to a line number.

MarkEdit’s own line and column control is separate. Hide it in **Settings → Editor** by turning off **Selection status**.

## Install

In MarkEdit, open **Extensions → Actions → Install from URL…** and paste:

```
https://github.com/RobbK17/markedit-status-bar/releases/download/v0.1.0/markedit-status-bar.js
```

Restart MarkEdit when it asks. To install by hand, save that file as:

```
~/Library/Containers/app.cyan.markedit/Data/Documents/scripts/markedit-status-bar.js
```

## Build

```bash
npm install
npm test
npm run build
```

The build copies `dist/markedit-status-bar.js` to:

```
~/Library/Containers/app.cyan.markedit/Data/Documents/scripts/
```

Quit MarkEdit and open it again. `npm run build:check` builds without copying. `npm run reload` quits and reopens MarkEdit.
