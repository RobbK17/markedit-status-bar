/** Count immediately at or below this size. Larger documents wait until typing pauses. */
export const WORD_COUNT_SYNC_LIMIT = 50_000;

export const WORD_COUNT_DEBOUNCE_MS = 250;

export function wordCountDelay(length: number): number {
  return length <= WORD_COUNT_SYNC_LIMIT ? 0 : WORD_COUNT_DEBOUNCE_MS;
}

export function countWords(text: string): number {
  const cjk = text.match(/\p{sc=Han}|\p{sc=Hiragana}|\p{sc=Katakana}|\p{sc=Hangul}/gu);
  const rest = text.replace(/\p{sc=Han}|\p{sc=Hiragana}|\p{sc=Katakana}|\p{sc=Hangul}/gu, ' ');
  const words = rest.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
  return (cjk?.length ?? 0) + (words?.length ?? 0);
}

/** 1-based visual column. Tabs expand to `tabSize`; other characters count as one. */
export function columnAt(lineText: string, offset: number, tabSize: number): number {
  const size = tabSize > 0 ? tabSize : 1;
  const end = Math.max(0, Math.min(offset, lineText.length));
  let column = 1;
  for (let index = 0; index < end; index += 1) {
    if (lineText[index] === '\t') {
      const filled = (column - 1) % size;
      column += size - filled;
    } else {
      column += 1;
    }
  }
  return column;
}

export function tabSizeOf(indentUnit: string | undefined): number {
  if (!indentUnit || indentUnit.includes('\t')) return 4;
  return indentUnit.length;
}

export function formatIndent(indentUnit: string | undefined): string | null {
  if (!indentUnit) return null;
  if (indentUnit.includes('\t')) return 'Tabs';
  if (indentUnit.length === 0) return null;
  return `Spaces: ${indentUnit.length}`;
}

export function formatLineEnding(separator: string): string {
  if (separator === '\r\n') return 'CRLF';
  if (separator === '\r') return 'CR';
  return 'LF';
}

export function fileNameFromPath(filePath: string | undefined): string {
  if (!filePath) return 'Untitled';
  const name = filePath.split(/[/\\]/).findLast(part => part.length > 0);
  return name || 'Untitled';
}

export function formatCursor(line: number, column: number): string {
  return `Ln ${line}, Col ${column}`;
}

export function formatCount(count: number, singular: string, plural = `${singular}s`): string {
  const label = count === 1 ? singular : plural;
  return `${count.toLocaleString('en-US')} ${label}`;
}

export function formatSelection(input: {
  rangeCount: number;
  charCount: number;
  lineSpan: number;
}): string | null {
  if (input.rangeCount <= 0) return null;
  if (input.rangeCount > 1) return `${input.rangeCount} selections`;
  if (input.lineSpan > 1) return `${input.lineSpan} lines selected`;
  return `${input.charCount.toLocaleString('en-US')} selected`;
}
