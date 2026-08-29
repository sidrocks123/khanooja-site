import test from 'node:test';
import assert from 'node:assert/strict';
import { findViolations, SCAN_GLOBS } from './check-prose.mjs';

test('flags an em dash', () => {
  const found = findViolations('A system decides — a person is accountable.');
  assert.equal(found.length, 1);
  assert.equal(found[0].match, '—');
  assert.equal(found[0].line, 1);
});

test('flags an en dash', () => {
  const found = findViolations('2021–2022');
  assert.equal(found.length, 1);
  assert.equal(found[0].match, '–');
});

test('flags a double hyphen inside prose', () => {
  const found = findViolations('the model -- and its cost');
  assert.equal(found.length, 1);
  assert.equal(found[0].match, '--');
});

test('allows a plain hyphen', () => {
  assert.deepEqual(findViolations('techno-functional lead, 0-to-1'), []);
});

test('skips frontmatter delimiters and horizontal rules', () => {
  const doc = '---\ntitle: Night Owl\n---\n\nBody text.\n\n---\n';
  assert.deepEqual(findViolations(doc), []);
});

test('still checks frontmatter values', () => {
  const doc = '---\nsummary: a co-pilot — for fund managers\n---\n';
  const found = findViolations(doc);
  assert.equal(found.length, 1);
  assert.equal(found[0].line, 2);
});

test('reports line and column of each violation', () => {
  const found = findViolations('clean line\nbad — line\n');
  assert.equal(found.length, 1);
  assert.equal(found[0].line, 2);
  assert.equal(found[0].column, 5);
});

test('reports every violation on a line', () => {
  assert.equal(findViolations('a — b -- c').length, 2);
});

test('scans current professional prose, not the writing archive', () => {
  assert.deepEqual(SCAN_GLOBS, [
    'src/content/work/**/*.md',
    'src/content/pages/**/*.md',
  ]);
});
