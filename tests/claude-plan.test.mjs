// The page asks for a paid Claude plan, and promises no way in that setup does not have (BLD-4984, nolan-app issue
// 1593). Node test runner, no browser: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const body = html.slice(html.indexOf('<body')).replace(/<script[\s\S]*?<\/script>/g, '');
const metas = [...html.matchAll(/<meta (?:name|property)="[^"]*description" content="([^"]*)"/g)].map((m) => m[1]);
/** Everything a person reads today: the page with its descriptions, without what is marked as still coming. */
const today = [...metas, body.replace(/<section id="next"[\s\S]*?<\/section>/, '').replace(/<[^>]*>/g, ' ')].join('\n');
const ais = /<section id="ais"[\s\S]*?<\/section>/.exec(body)[0];

test('a paid Claude plan is asked for before anything can be downloaded, and at both buttons', () => {
  const asks = [...body.matchAll(/<p class="need">[^<]*\bpaid Claude plan\b[^<]*<\/p>/g)];
  assert.equal(asks.length, 2);
  assert.ok(asks[0].index < body.indexOf('NOLAN-Setup.exe'));
});

test("the Claude section says it in the words of the app's first screen", () => {
  assert.ok(ais.includes("You need a paid Claude plan. The free one doesn't work with me."));
  assert.ok(body.includes("You sign in on Claude's own page. I never see your password."));
});

test('someone with no account or no plan is sent to the same Claude pages as in the app', () => {
  const links = [...ais.matchAll(/<a href="([^"]*)">([^<]*)<\/a>/g)].map((m) => [m[2], m[1]]);
  assert.deepEqual(links, [
    ['Make a Claude account', 'https://claude.ai/login'],
    ["See Claude's plans", 'https://claude.com/pricing'],
  ]);
});

test('no other AI, no key and no free start is promised, and no price is named', () => {
  assert.equal(metas.length, 2);
  assert.doesNotMatch(today, /\b(gemini|chatgpt|openai|grok|ollama)\b/i);
  assert.doesNotMatch(today, /free to start|(?<!arrow )\bkeys?\b/i);
  assert.doesNotMatch(today, /every AI|AIs you (?:already )?(?:have|use)|AI you like|or several|big names|best suited|runs? on your own computer|\bAIs\b/i);
  assert.doesNotMatch(today, /[$€£]\s?\d/);
});
