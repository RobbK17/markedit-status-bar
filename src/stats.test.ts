import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  columnAt,
  countWords,
  wordCountDelay,
  fileNameFromPath,
  formatCount,
  formatCursor,
  formatIndent,
  formatLineEnding,
  formatSelection,
  tabSizeOf,
} from './stats.ts';

test('large documents debounce word counting', () => {
  assert.equal(wordCountDelay(0), 0);
  assert.equal(wordCountDelay(50_000), 0);
  assert.equal(wordCountDelay(50_001), 250);
});

test('countWords splits prose, keeps contractions, and counts CJK per character', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   '), 0);
  assert.equal(countWords('hello'), 1);
  assert.equal(countWords('hello world'), 2);
  assert.equal(countWords("it's well-known"), 2);
  assert.equal(countWords('Hello 世界'), 3);
  assert.equal(countWords('你好'), 2);
  assert.equal(countWords('2024'), 1);
});

test('columnAt is 1-based and expands tabs', () => {
  assert.equal(columnAt('', 0, 4), 1);
  assert.equal(columnAt('hello', 0, 4), 1);
  assert.equal(columnAt('hello', 5, 4), 6);
  assert.equal(columnAt('ab\tc', 2, 4), 3);
  assert.equal(columnAt('ab\tc', 3, 4), 5);
});

test('indent and line-ending labels', () => {
  assert.equal(formatIndent(undefined), null);
  assert.equal(formatIndent('  '), 'Spaces: 2');
  assert.equal(formatIndent('\t'), 'Tabs');
  assert.equal(tabSizeOf('  '), 2);
  assert.equal(tabSizeOf('\t'), 4);
  assert.equal(formatLineEnding('\n'), 'LF');
  assert.equal(formatLineEnding('\r\n'), 'CRLF');
  assert.equal(formatLineEnding('\r'), 'CR');
});

test('file name falls back to Untitled', () => {
  assert.equal(fileNameFromPath(undefined), 'Untitled');
  assert.equal(fileNameFromPath(''), 'Untitled');
  assert.equal(fileNameFromPath('/tmp/notes/draft.md'), 'draft.md');
  assert.equal(fileNameFromPath('/tmp/'), 'tmp');
});

test('cursor, counts, and selection summaries', () => {
  assert.equal(formatCursor(12, 4), 'Ln 12, Col 4');
  assert.equal(formatCount(1, 'word'), '1 word');
  assert.equal(formatCount(1204, 'word'), '1,204 words');
  assert.equal(formatSelection({ rangeCount: 0, charCount: 0, lineSpan: 0 }), null);
  assert.equal(formatSelection({ rangeCount: 1, charCount: 3, lineSpan: 1 }), '3 selected');
  assert.equal(formatSelection({ rangeCount: 1, charCount: 20, lineSpan: 4 }), '4 lines selected');
  assert.equal(formatSelection({ rangeCount: 2, charCount: 0, lineSpan: 0 }), '2 selections');
});
