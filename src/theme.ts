import { EditorView } from '@codemirror/view';

export const statusBarTheme = EditorView.baseTheme({
  '&light .cm-panels-bottom:has(.cm-statusbar)': {
    backgroundColor: '#f3f3f3',
    borderTop: '1px solid #e5e5e5',
  },
  '&dark .cm-panels-bottom:has(.cm-statusbar)': {
    backgroundColor: '#181818',
    borderTop: '1px solid #2b2b2b',
  },
  '.cm-statusbar': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    boxSizing: 'border-box',
    height: '22px',
    padding: '0 4px',
    overflow: 'hidden',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontSize: '12px',
    lineHeight: '22px',
    userSelect: 'none',
    cursor: 'default',
  },
  '&light .cm-statusbar': {
    color: '#3b3b3b',
    backgroundColor: '#f3f3f3',
  },
  '&dark .cm-statusbar': {
    color: '#cccccc',
    backgroundColor: '#181818',
  },
  '.cm-statusbar-side': {
    display: 'flex',
    alignItems: 'center',
    minWidth: '0',
    gap: '1px',
  },
  '.cm-statusbar-side.right': {
    flexShrink: '0',
  },
  '.cm-statusbar-item': {
    appearance: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    height: '22px',
    margin: '0',
    padding: '0 6px',
    border: '0',
    borderRadius: '3px',
    background: 'transparent',
    color: 'inherit',
    font: 'inherit',
    whiteSpace: 'nowrap',
    cursor: 'default',
  },
  '.cm-statusbar-item[hidden]': {
    display: 'none',
  },
  '.cm-statusbar-item.is-action': {
    cursor: 'pointer',
  },
  '&light .cm-statusbar-item.is-action:hover': {
    backgroundColor: '#e8e8e8',
  },
  '&dark .cm-statusbar-item.is-action:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  '.cm-statusbar-item:focus-visible': {
    outline: '1px solid #007acc',
    outlineOffset: '-2px',
  },
  '.cm-statusbar-name': {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
});
