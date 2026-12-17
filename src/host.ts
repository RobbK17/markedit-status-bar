import { MarkEdit } from 'markedit-api';
import { fileNameFromPath, formatIndent } from './stats';

export type FileLabel = {
  name: string;
  path?: string;
};

export type ChromeState = {
  indent: string | null;
  readOnly: boolean;
};

let fileLabel: FileLabel = { name: 'Untitled' };
let chrome: ChromeState = { indent: null, readOnly: false };
const listeners = new Set<() => void>();
let watching = false;

export function getFileLabel(): FileLabel {
  return fileLabel;
}

export function getChrome(): ChromeState {
  return chrome;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emit(): void {
  for (const listener of listeners) listener();
}

export async function refreshFileLabel(): Promise<void> {
  let info: { filePath: string } | undefined;
  try {
    info = await MarkEdit.getFileInfo();
  } catch {
    return;
  }

  const path = info?.filePath;
  const name = fileNameFromPath(path);
  if (name === fileLabel.name && path === fileLabel.path) return;
  fileLabel = path ? { name, path } : { name };
  emit();
}

export function refreshChrome(): void {
  const config = MarkEdit.editorConfig;
  const indent = formatIndent(config?.indentUnit);
  const readOnly = Boolean(config?.readOnlyMode);
  if (indent === chrome.indent && readOnly === chrome.readOnly) return;
  chrome = { indent, readOnly };
  emit();
}

export function startHostWatch(): void {
  if (watching) return;
  watching = true;
  void refreshFileLabel();
  refreshChrome();
  window.addEventListener('focus', () => {
    void refreshFileLabel();
  });
  window.setInterval(() => {
    void refreshFileLabel();
  }, 2000);
  MarkEdit.onEditorConfigChange(() => {
    refreshChrome();
  });
}
