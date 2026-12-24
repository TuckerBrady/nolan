// What a person needs before they start (BLD-4931, nolan-app issue 1592; the Claude plan is BLD-4984, issue 1593). Node test runner, no browser: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const body = html.slice(html.indexOf('<body'));
const NEED =
  "You need an invite and a paid Claude plan. Once I'm installed, you make an account with your email. Then someone lets you in, and the phrase that wakes me comes by email.";
const TAG = `<p class="need">${NEED}</p>`;

test('each large Download button has the line right above it, in its own row', () => {
  const rows = [...body.matchAll(/<div class="cta-row[^"]*"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => m[1].trim());
  assert.equal(rows.length, 2, 'the top button and the closing one');
  for (const row of rows) {
    assert.ok(row.startsWith(TAG), 'the line comes first');
    assert.match(row.slice(TAG.length), /^\s*<a class="btn" href="[^"]+NOLAN-Setup\.exe">Download for Windows<\/a>/);
  }
});

test('nothing on the page can be downloaded before the line is read', () => {
  assert.ok(body.indexOf(TAG) > 0);
  assert.ok(body.indexOf(TAG) < body.indexOf('NOLAN-Setup.exe'));
});

test('it names the invite, the Claude plan, the account, being let in and the email, and promises no waiting time', () => {
  for (const w of [/\binvite\b/, /\bpaid Claude plan\b/, /\baccount\b/, /\blets you in\b/, /\bphrase\b/, /\bemail\b/]) assert.match(NEED, w);
  assert.doesNotMatch(NEED, /\b(minutes?|hours?|days?|weeks?|soon|quick(ly)?|shortly|usually|within|today|tomorrow)\b/i);
});

test('its own style never hides it', () => {
  const rules = [...html.matchAll(/[^{}]*\.need\b[^{}]*\{[^}]*\}/g)].map((m) => m[0].trim());
  assert.deepEqual(rules, ['.need{color:var(--ink-2);max-width:80ch;margin:0;text-wrap:balance}']);
});
