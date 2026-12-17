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
let filePoll: number | undefined;
let focusListener: (() => void) | undefined;

export function getFileLabel(): FileLabel {
  return fileLabel;
}

export function getChrome(): ChromeState {
  return chrome;
}

export function subscribe(listener: () => void): () => void {
  const wasEmpty = listeners.size === 0;
  listeners.add(listener);
  if (wasEmpty) startFileWatch();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stopFileWatch();
  };
}

function startFileWatch(): void {
  if (filePoll !== undefined) return;
  void refreshFileLabel();
  focusListener = () => {
    void refreshFileLabel();
  };
  window.addEventListener('focus', focusListener);
  filePoll = window.setInterval(() => {
    void refreshFileLabel();
  }, 2000);
}

function stopFileWatch(): void {
  if (filePoll === undefined) return;
  window.clearInterval(filePoll);
  filePoll = undefined;
  if (focusListener) {
    window.removeEventListener('focus', focusListener);
    focusListener = undefined;
  }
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
}

export function startHostWatch(): void {
  if (watching) return;
  watching = true;
  refreshChrome();
  emit();
  MarkEdit.onEditorConfigChange(() => {
    refreshChrome();
    emit();
  });
}
