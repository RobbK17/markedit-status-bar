import { EditorSelection, EditorState, type Extension } from '@codemirror/state';
import { EditorView, showPanel, type Panel } from '@codemirror/view';
import { MarkEdit } from 'markedit-api';
import { getChrome, getFileLabel, subscribe } from './host';
import {
  columnAt,
  countWords,
  formatCount,
  formatCursor,
  formatLineEnding,
  formatSelection,
  tabSizeOf,
} from './stats';

type DocStats = {
  doc: EditorState['doc'];
  words: number;
  lines: number;
  ending: string;
};

function item(className = ''): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className ? `cm-statusbar-item ${className}` : 'cm-statusbar-item';
  element.tabIndex = -1;
  return element;
}

function selectionInfo(state: EditorState): { rangeCount: number; charCount: number; lineSpan: number } {
  const ranges = state.selection.ranges.filter(range => !range.empty);
  if (ranges.length === 0) return { rangeCount: 0, charCount: 0, lineSpan: 0 };
  if (ranges.length > 1) return { rangeCount: ranges.length, charCount: 0, lineSpan: 0 };
  const range = ranges[0];
  const fromLine = state.doc.lineAt(range.from).number;
  const toLine = state.doc.lineAt(range.to).number;
  return {
    rangeCount: 1,
    charCount: range.to - range.from,
    lineSpan: toLine - fromLine + 1,
  };
}

export async function goToLine(view: EditorView): Promise<void> {
  const current = view.state.doc.lineAt(view.state.selection.main.head).number;
  const entered = await MarkEdit.showTextBox({
    title: 'Go to Line',
    placeholder: `1–${view.state.doc.lines}`,
    defaultValue: String(current),
  });
  if (entered == null) return;
  const trimmed = String(entered).trim();
  if (!/^\d+$/.test(trimmed)) {
    MarkEdit.playSystemBeep();
    return;
  }

  const lineNumber = Math.min(Math.max(Number(trimmed), 1), view.state.doc.lines);
  const line = view.state.doc.line(lineNumber);
  view.dispatch({
    selection: EditorSelection.cursor(line.from),
    scrollIntoView: true,
  });
  view.focus();
}

function statusPanel(view: EditorView): Panel {
  const dom = document.createElement('div');
  dom.className = 'cm-statusbar';

  const left = document.createElement('div');
  left.className = 'cm-statusbar-side left';
  const right = document.createElement('div');
  right.className = 'cm-statusbar-side right';

  const nameItem = item('cm-statusbar-name');
  const readOnlyItem = item();
  readOnlyItem.textContent = 'Read-only';
  const cursorItem = item();
  const selectionItem = item();
  const wordsItem = item();
  const linesItem = item();
  const indentItem = item();
  const endingItem = item();
  const modeItem = item();
  modeItem.textContent = 'Markdown';
  modeItem.title = 'Language mode';

  left.append(nameItem, readOnlyItem);
  right.append(cursorItem, selectionItem, wordsItem, linesItem, indentItem, endingItem, modeItem);
  dom.append(left, right);

  let docStats: DocStats | null = null;

  const render = () => {
    const state = view.state;
    if (!docStats || docStats.doc !== state.doc) {
      let ending = 'LF';
      try {
        ending = formatLineEnding(MarkEdit.editorAPI.getLineBreak());
      } catch {
        ending = 'LF';
      }
      docStats = {
        doc: state.doc,
        words: countWords(state.doc.toString()),
        lines: state.doc.lines,
        ending,
      };
    }

    const file = getFileLabel();
    nameItem.textContent = file.name;
    nameItem.title = file.path ?? 'Not saved yet';
    nameItem.classList.toggle('is-action', Boolean(file.path));

    const chrome = getChrome();
    readOnlyItem.hidden = !chrome.readOnly;

    const line = state.doc.lineAt(state.selection.main.head);
    const indentUnit = MarkEdit.editorConfig?.indentUnit;
    cursorItem.textContent = formatCursor(
      line.number,
      columnAt(line.text, state.selection.main.head - line.from, tabSizeOf(indentUnit)),
    );
    cursorItem.title = 'Go to Line';
    cursorItem.classList.add('is-action');

    const selection = formatSelection(selectionInfo(state));
    selectionItem.hidden = selection == null;
    selectionItem.textContent = selection ?? '';

    wordsItem.textContent = formatCount(docStats.words, 'word');
    linesItem.textContent = formatCount(docStats.lines, 'line');

    indentItem.hidden = chrome.indent == null;
    indentItem.textContent = chrome.indent ?? '';
    endingItem.textContent = docStats.ending;
    endingItem.title = 'Line ending';
  };

  nameItem.addEventListener('click', () => {
    if (!getFileLabel().path) return;
    void MarkEdit.revealFile();
  });
  cursorItem.addEventListener('click', () => {
    void goToLine(view);
  });

  const unsubscribe = subscribe(render);
  render();

  return {
    dom,
    top: false,
    update(update) {
      if (update.docChanged || update.selectionSet) render();
    },
    destroy() {
      unsubscribe();
    },
  };
}

export const statusBar: Extension = showPanel.of(statusPanel);
