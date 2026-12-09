// Beta tester install guide (#523, S3-T2, BLD-4465). Node test runner, no browser:
// node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const labels = JSON.parse(readFileSync(join(root, 'install-labels.json'), 'utf8')).labels;

const FIXED = 'https://github.com/TuckerBrady/nolan/releases/latest/download/NOLAN-Setup.exe';

const COPY = {
  link: "Windows warned you? Here's what to do.",
  heading: "Installing me while I'm new",
  intro: "Windows doesn't know me yet, so it asks you to be sure. It takes three clicks.",
  steps: [
    'If your browser says the download "isn\'t commonly downloaded", choose Keep. In Edge, click the three dots next to it, then Keep, then Show more, then Keep anyway.',
    'Open it. If Windows says "Windows protected your PC", click More info, then Run anyway.',
    'I install myself and open on my own. Setting me up takes about three minutes.',
  ],
  stop: "If Windows says Smart App Control blocked me, stop there and tell Tucker. Please don't turn Smart App Control off. That PC needs the signed version of me, which is coming.",
};

const decode = (s) =>
  s.replace(/&quot;|&#34;/g, '"').replace(/&#39;|&apos;|&rsquo;/g, "'").replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ');
const text = (s) => decode(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

function section() {
  const m = html.match(/<section\b[^>]*\bid="install-help"[^>]*>([\s\S]*?)<\/section>/);
  assert.ok(m, 'section#install-help is on the page');
  return m[1];
}
const stopNote = (s) => {
  const m = s.match(/<p\b[^>]*class="[^"]*\bstop-note\b[^"]*"[^>]*>([\s\S]*?)<\/p>/g) || [];
  return m;
};
const steps = (s) => {
  const ol = s.match(/<ol\b[^>]*>([\s\S]*?)<\/ol>/g) || [];
  assert.equal(ol.length, 1, 'exactly one numbered list');
  return (ol[0].match(/<li\b[^>]*>([\s\S]*?)<\/li>/g) || []).map(text);
};

test('REQ-4465-1: #install-help has exactly three numbered steps and one stop note', () => {
  const s = section();
  assert.equal(steps(s).length, 3);
  assert.equal(stopNote(s).length, 1);
  assert.equal((html.match(/id="install-help"/g) || []).length, 1, 'one element carries the id');
});

test('REQ-4465-2: the link sits by the Download button and the section follows the hero', () => {
  const hero = html.match(/<section\b[^>]*class="hero"[^>]*>([\s\S]*?)<\/section>/);
  assert.ok(hero);
  const a = [...hero[1].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].find((m) => text(m[2]) === COPY.link);
  assert.ok(a, 'hero has the guide link');
  assert.match(a[1], /href="#install-help"/);
  const cta = hero[1].match(/<div class="cta-row[^"]*"[^>]*>([\s\S]*?)<\/div>/);
  assert.ok(cta && text(cta[1]).includes(COPY.link), 'the link is in the Download button row');
  const after = html.slice(html.indexOf(hero[0]) + hero[0].length);
  assert.match(after, /^\s*<section\b[^>]*\bid="install-help"/, 'the guide comes straight after the hero');
});

test('REQ-4465-3: the guide says exactly the agreed copy', () => {
  const s = section();
  const h = s.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/);
  assert.ok(h);
  assert.equal(text(h[1]), COPY.heading);
  assert.ok(text(s).includes(COPY.intro), 'intro');
  assert.deepEqual(steps(s), COPY.steps);
  assert.equal(text(stopNote(s)[0]), COPY.stop);
  const whole = [COPY.heading, COPY.intro, ...COPY.steps, COPY.stop, 'Download for Windows'].join(' ');
  assert.equal(text(s), whole, 'the section says nothing else');
});

const OWN_CLASSES = ['wrap', 'glass', 'install-card', 'note', 'install-steps', 'stop-note', 'fine'];
test('REQ-4465-3: no part of the guide is hidden', () => {
  const s = section();
  assert.doesNotMatch(s, /\b(hidden|inert|aria-hidden|style)\b\s*=?/i, 'no hidden, inert, aria-hidden or inline style in the guide');
  for (const m of s.matchAll(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/g))
    for (const c of (m[1] ?? m[2]).split(/\s+/).filter(Boolean))
      assert.ok(OWN_CLASSES.includes(c), `class "${c}" is one of the guide's own`);
  const css = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  const hides = /display\s*:\s*none|visibility\s*:\s*(hidden|collapse)|opacity\s*:\s*0(\.0*)?\s*(;|}|!)|\bclip(-path)?\s*:|(^|[;{\s])(width|height|max-height|max-width|font-size)\s*:\s*(0|1px)\b|text-indent\s*:\s*-|content-visibility\s*:\s*hidden|transform\s*:[^;}]*scale\(\s*0/i;
  for (const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = rule[1];
    if (!/install-help|install-card|install-steps|stop-note|\.note\b|\.glass\b|\.fine\b|(^|[\s,>~+])(section|ol|li|p|h2|a|div)\b/.test(sel)) continue;
    if (!/install|stop-note|\.note\b|\.glass\b|\.fine\b|\.wrap\b/.test(sel)) continue;
    assert.doesNotMatch(rule[2], hides, `CSS rule "${sel.trim()}" does not hide part of the guide`);
  }
});

test('REQ-4465-2: the approved hero line and its Join the beta link are unchanged', () => {
  assert.ok(html.includes(`<p class="fine">Windows only for now. Windows may say it doesn't recognise the publisher. Choose More info, then Run anyway. On a Mac? <a href="mailto:`));
  const css = html.match(/<style\b[^>]*>([\s\S]*?)<\/style>/)[1];
  assert.doesNotMatch(css, /(^|[,}\s])\.(cta-row|hero)[^{,]*\.fine\s+a\b/m, 'no new colour rule reaches the hero links');
});

test('REQ-4465-4: every quoted label is in install-labels.json, and every listed label is used', () => {
  const t = text(section());
  const quoted = [...t.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const names = labels.map((l) => l.text);
  for (const q of quoted) assert.ok(names.includes(q), `"${q}" is listed in install-labels.json`);
  for (const l of labels) {
    assert.ok(t.includes(l.text), `listed label "${l.text}" appears in the guide`);
    assert.ok(typeof l.where === 'string' && l.where.length > 0, `"${l.text}" says where it is shown`);
    assert.ok('checked' in l, `"${l.text}" records when it was last checked`);
  }
  for (const button of ['Keep', 'Show more', 'Keep anyway', 'More info', 'Run anyway'])
    assert.ok(names.includes(button), `button "${button}" is listed`);
});

test('REQ-4465-5: every picture in the guide exists and has alt text', () => {
  for (const m of section().matchAll(/<img\b([^>]*)>/g)) {
    const src = m[1].match(/\bsrc="([^"]+)"/);
    const alt = m[1].match(/\balt="([^"]*)"/);
    assert.ok(src, 'img has a src');
    assert.ok(!/^https?:/.test(src[1]), 'pictures are served from this site');
    assert.ok(existsSync(join(root, src[1])), `${src[1]} exists`);
    assert.ok(alt && alt[1].trim().length > 0, `${src[1]} has alt text`);
  }
});

test('REQ-4465-6: download links all use the fixed URL and the guide has one', () => {
  const hrefs = [...html.matchAll(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map((m) => decode(m[1] ?? m[2] ?? m[3]));
  const dl = hrefs.filter((h) => /download|\.exe\b|releases/i.test(h));
  assert.ok(dl.length >= 3, 'hero, guide and closing download links');
  for (const h of dl) assert.equal(h, FIXED);
  for (const h of hrefs) if (/github\.com\/[^/]+\/[^/]+\/releases/.test(h)) assert.equal(h, FIXED);
  const own = [...section().matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
  assert.ok(own.some((m) => decode(m[1]).includes(`href="${FIXED}"`) && text(m[2]) === 'Download for Windows'));
});

test('REQ-4465-7: no emoji and no jargon in the guide', () => {
  const t = text(section());
  assert.doesNotMatch(t, /\p{Extended_Pictographic}/u);
  const prose = t.replace(/"[^"]*"/g, '');
  for (const w of [/\binstaller\b/i, /\bexecutable\b/i, /\.exe\b/i, /\bSmartScreen\b/i])
    assert.doesNotMatch(prose, w);
});

test('REQ-4465-8: the guide never tells the person to turn Smart App Control off', () => {
  const t = text(section());
  const bare = t.replace(/don't turn Smart App Control off/g, '');
  assert.doesNotMatch(bare, /\b(turn|switch|disable|toggle)\b[^.]*Smart App Control|Smart App Control[^.]*\b(off|disabled?)\b/i);
  assert.match(t, /don't turn Smart App Control off/);
});

test('REQ-4465-9: README says steps 1 and 2 and the stop note go once a signed build ships, step 3 stays', () => {
  const r = readFileSync(join(root, 'README.md'), 'utf8').replace(/\s+/g, ' ');
  assert.match(r, /install-help/);
  assert.match(r, /When a signed installer with reputation ships \(S3-T4\), remove steps 1 and 2 and the stop note\.\*\* Keep step 3\./);
  assert.match(r, /install-labels\.json/);
});
