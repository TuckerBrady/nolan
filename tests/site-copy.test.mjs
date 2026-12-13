import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const body = html.slice(html.indexOf('<body'));
const visible = body.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<details class="brain-alt">[\s\S]*?<\/details>/, '');

test('coming-soon items say plainly they are not in the download yet', () => {
  assert.match(html, /None of this is in today's download yet/);
  assert.equal((html.match(/<span class="soon">Coming<\/span>/g) ?? []).length, 4);
});

test('the page speaks to one person: no company or admin wording outside the made-up example memory', () => {
  assert.doesNotMatch(visible, /\b(company|companies|admin|administrator|enterprise)\b/i);
});

test('the page makes no claim the product cannot keep today', () => {
  assert.doesNotMatch(visible, /\b(unlimited|guarantee|always on|real-time sync)\b/i);
});
