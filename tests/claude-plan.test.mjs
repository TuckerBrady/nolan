// The page asks for a paid Claude plan, and promises no way in that setup does not have (BLD-4984, nolan-app issue
// 1593). Node test runner, no browser: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const body = html.slice(html.indexOf('<body')).replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '');
const metas = [...html.matchAll(/<meta (?:name|property)="[^"]*description" content="([^"]*)"/g)].map((m) => m[1]);
/** Everything a person reads today: the page with its descriptions, without what is marked as still coming. */
const today = [...metas, body.replace(/<section id="next"[\s\S]*?<\/section>/, '').replace(/<[^>]*>/g, ' ')].join('\n');
const ais = /<section id="ais"[\s\S]*?<\/section>/.exec(body)?.[0] ?? '';
const text = (s) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').replace(/ \./g, '.').trim();

test('a paid Claude plan is asked for before anything can be downloaded, and at both buttons', () => {
  const asks = [...body.matchAll(/<p class="need">[^<]*\bpaid Claude plan\b[^<]*<\/p>/g)];
  assert.equal(asks.length, 2);
  assert.ok(asks[0].index < body.indexOf('NOLAN-Setup.exe'));
});

test("the Claude section says it in the words of the app's first screen", () => {
  // The whole section, so nothing else is offered in it.
  assert.equal(
    text(ais),
    "Works with Claude Bring your Claude plan. You need a paid Claude plan. The free one doesn't work with me. New to Claude? Make a Claude account. No paid plan yet? See Claude's plans.",
  );
});

test("the password card is about Claude's password only: the NOLAN account has one of its own", () => {
  assert.ok(text(body).includes("Your Claude password stays with Claude You sign in on Claude's own page. I never see your Claude password."));
  assert.doesNotMatch(text(body), /(?<!Claude )\bpassword\b/i);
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
  assert.doesNotMatch(today, /\b(gemini|chatgpt|gpt|openai|grok|ollama|copilot|mistral|perplexity|deepseek|llama)\b/i);
  assert.doesNotMatch(today, /(?<!arrow )\bkeys?\b/i);
  // The one free thing named is the plan that does not work.
  assert.equal(today.match(/\bfree\b/gi).length, 1);
  assert.doesNotMatch(today, /every AI|AIs you (?:already )?(?:have|use)|AI you like|or several|big names|best suited|runs? on your own computer|\bAIs\b/i);
  assert.doesNotMatch(today, /[$€£]\s?\d|\b\d+ (?:dollars|euros|pounds)\b|\ba month\b/i);
});
