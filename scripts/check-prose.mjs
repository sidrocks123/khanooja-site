import { readFile, glob } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const FORBIDDEN = /—|–|--/g;
const DELIMITER = /^-{3,}$/;

// Current professional prose only. `src/content/writing` is deliberately
// excluded: those posts were published in 2021 and 2022, before the
// plain-hyphen rule existed, and are reproduced as they were written.
// Editing their punctuation to satisfy a later house style would make the
// archive a paraphrase rather than a record.
export const SCAN_GLOBS = [
  'src/content/work/**/*.md',
  'src/content/pages/**/*.md',
];

export function findViolations(text) {
  const out = [];
  text.split('\n').forEach((line, i) => {
    if (DELIMITER.test(line.trim())) return;
    FORBIDDEN.lastIndex = 0;
    let m;
    while ((m = FORBIDDEN.exec(line)) !== null) {
      out.push({ line: i + 1, column: m.index + 1, match: m[0] });
    }
  });
  return out;
}

export async function checkFiles(paths) {
  const out = [];
  for (const file of paths) {
    const text = await readFile(file, 'utf8');
    for (const v of findViolations(text)) out.push({ file, ...v });
  }
  return out;
}

async function main() {
  const paths = [];
  for (const pattern of SCAN_GLOBS) {
    for await (const entry of glob(pattern)) paths.push(entry);
  }
  const violations = await checkFiles(paths);
  if (violations.length === 0) {
    console.log(`check-prose: ${paths.length} files clean`);
    return;
  }
  for (const v of violations) {
    const name = v.match === '--' ? 'double hyphen'
      : v.match === '—' ? 'em dash' : 'en dash';
    console.error(`${v.file}:${v.line}:${v.column}  ${name}`);
  }
  console.error(`\ncheck-prose: ${violations.length} violation(s). Use a plain hyphen.`);
  process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
