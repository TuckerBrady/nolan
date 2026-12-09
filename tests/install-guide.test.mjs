// Beta tester install guide (#523, S3-T2, BLD-4465). Node test runner, no browser:
// node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const labels = JSON.parse(readFileSync(join(root, 'install-labels.json'), 'utf8')).labels;

const FIXED = 'https://github.com/TuckerBrady/nolan/releases/latest/download/NOLAN-Setup.exe';

const COPY = {
  link: "Windows warned you? Here's what to do.",
  heading: "Installing me while I'm new",
  intro: "Windows doesn't know me yet, so it asks you to be sure. It only takes a few clicks.",
  steps: [
    'If your browser says the download "isn\'t commonly downloaded", choose Keep. In Edge, click the three dots next to it, then Keep, then Show more, then Keep anyway.',
    'Open it. If Windows says "Windows protected your PC", click More info, then Run anyway.',
    'I install myself and open on my own. Setting me up takes about three minutes.',
  ],
  stop: "If Windows says Smart App Control blocked me, stop there and tell Tucker. Please don't turn Smart App Control off. That PC can't run me yet.",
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
const OWN_TAGS = ['div', 'h2', 'p', 'ol', 'li', 'a', 'img'];
const OWN_ATTRS = ['class', 'id', 'href', 'role', 'aria-labelledby', 'src', 'alt'];
// The guide is fixed copy in fixed markup, so its exact HTML is pinned. When the owed pictures or a
// design pick land, update GUIDE_HTML in the same change (the checks below still apply).
const GUIDE_HTML = `<section id="install-help" aria-labelledby="install-help-title">
    <div class="wrap">
      <div class="glass install-card">
        <h2 id="install-help-title">Installing me while I'm new</h2>
        <p class="note">Windows doesn't know me yet, so it asks you to be sure. It only takes a few clicks.</p>
        <ol class="install-steps" role="list">
          <li>If your browser says the download "isn't commonly downloaded", choose Keep. In Edge, click the three dots next to it, then Keep, then Show more, then Keep anyway.</li>
          <li>Open it. If Windows says "Windows protected your PC", click More info, then Run anyway.</li>
          <li>I install myself and open on my own. Setting me up takes about three minutes.</li>
        </ol>
        <p class="stop-note">If Windows says Smart App Control blocked me, stop there and tell Tucker. Please don't turn Smart App Control off. That PC can't run me yet.</p>
        <p class="fine"><a href="https://github.com/TuckerBrady/nolan/releases/latest/download/NOLAN-Setup.exe">Download for Windows</a></p>
      </div>
    </div>
  </section>`;
test('REQ-4465-3: the guide section is exactly the built markup', () => {
  const got = html.match(/<section\b[^>]*\bid="install-help"[\s\S]*?<\/section>/i);
  assert.ok(got);
  assert.equal(got[0], GUIDE_HTML);
  assert.equal(html.split(GUIDE_HTML).length, 2, 'the guide appears once');
});

test('REQ-4465-3: the guide is built only from plain, always-shown parts', () => {
  const s = section();
  for (const tag of s.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*)>/g)) {
    assert.ok(OWN_TAGS.includes(tag[1].toLowerCase()), `<${tag[1]}> is allowed in the guide (no details, summary, template, style or script)`);
    for (const at of tag[2].matchAll(/([^\s=/]+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/g))
      assert.ok(OWN_ATTRS.includes(at[1].toLowerCase()), `attribute "${at[1]}" is allowed in the guide (no hidden, inert, style, aria-hidden, title)`);
  }
  for (const m of s.matchAll(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/g))
    for (const c of (m[1] ?? m[2]).split(/\s+/).filter(Boolean))
      assert.ok(OWN_CLASSES.includes(c), `class "${c}" is one of the guide's own`);  for (const m of s.matchAll(/\bid\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))
    assert.equal(m[1] ?? m[2] ?? m[3], 'install-help-title', 'the only id inside the guide is its heading');
  for (const m of s.matchAll(/\brole\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))
    assert.equal(m[1] ?? m[2] ?? m[3], 'list', 'the only role inside the guide is list');
  assert.match(html, /<section id="install-help" aria-labelledby="install-help-title">/, 'the section tag is exactly as built');
});

test('REQ-4465-3: no inline style or handler anywhere on the page can hide or rewrite the guide', () => {
  assert.doesNotMatch(html, /<[a-zA-Z][^>]*\son[a-z]+\s*=/i, 'no on<event> attributes on the page');
  for (const m of html.matchAll(/<[a-zA-Z][^>]*\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi))
    assert.match(m[1] ?? m[2] ?? m[3], /^--d:\d$/, 'inline styles on the page are only reveal delays (--d:N)');
});

// The page's styles and scripts can hide or rewrite any part of the guide in ways a static
// check cannot see, so their exact text is pinned. Whoever changes them opens the page, checks
// the whole guide still shows (heading, three steps, stop note, link) at desktop and phone
// width, then updates the pin. The guide's own rules must stay exactly as below.
const STYLE_SHA256 = '50b8898d9c115acbe4c526e4177256ab0a96e19492a101792ca7dffd3ddd4860';
const SCRIPT_SHA256 = '4600363239d63e62728c96016961e0fa649b50ec68eb9183b4dbf30b003c8676';
const BRAIN_SHA256 = '42dfc63fb1b0b055896f0dcce9abd3b4510192721481bbc2f0ed1efac370f27e';
const GUIDE_CSS = `#install-help{padding-top:0}
.install-card{padding:28px 30px;max-width:640px;margin:0 auto}
.install-card h2{font-size:1.35rem;font-weight:500;margin:0 0 8px}
.install-steps{counter-reset:step;list-style:none;margin:22px 0;padding:0;display:grid;gap:16px}
.install-steps li{counter-increment:step;display:flex;gap:14px;align-items:flex-start;color:var(--ink-2)}
.install-steps li::before{content:counter(step);flex:none;width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.35);display:grid;place-items:center;font-family:var(--mono);font-size:.85rem;color:var(--ink)}
.stop-note{margin:0 0 18px;padding:14px 16px;border:1px solid var(--line);border-radius:14px;color:var(--ink-2)}
.install-card .fine a{color:var(--ink-2)}`;
const sha = (t) => createHash('sha256').update(t).digest('hex');
const blocks = (tag) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'gi'))].map((m) => m[0]).join('\n');
test('REQ-4465-3: nothing in the page styles or scripts hides or changes the guide', () => {
  assert.doesNotMatch(html, /<link\b[^>]*\bstylesheet\b/i, 'no outside stylesheet');
  const scriptSrcs = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*"([^"]*)"/gi)].map((m) => m[1]);
  assert.deepEqual(scriptSrcs, ['brain3d.site.js'], 'the only outside script is brain3d.site.js (nolan PR 1), allowed by name and pinned by hash');
  const brain = readFileSync(join(root, 'brain3d.site.js'), 'utf8').replace(/\r\n/g, '\n');
  assert.equal(sha(brain), BRAIN_SHA256, 'brain3d.site.js changed: check the guide still shows whole, then update BRAIN_SHA256');
  assert.doesNotMatch(brain, /install-help|stop-note/i, 'the brain script never touches the guide');
  assert.ok(html.includes(GUIDE_CSS), "the guide's own CSS rules are exactly as built");
  assert.equal(sha(blocks('style')), STYLE_SHA256, 'page styles changed: check the guide still shows whole, then update STYLE_SHA256');
  assert.equal(sha(blocks('script')), SCRIPT_SHA256, 'page scripts changed: check the guide still shows whole, then update SCRIPT_SHA256');
  assert.doesNotMatch(blocks('script'), /install|stop-note/i, 'no script touches the guide');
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
    assert.ok(new RegExp(`(^|[^\\w'])${l.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w'])`).test(t.replace(/Keep anyway|Run anyway/g, (m) => (l.text === m ? m : ''))) || t.includes(`"${l.text}"`), `listed label "${l.text}" appears in the guide`);
    assert.ok(typeof l.where === 'string' && l.where.length > 0, `"${l.text}" says where it is shown`);
    assert.ok('checked' in l, `"${l.text}" records when it was last checked`);
  }
  for (const button of ['Keep', 'Show more', 'Keep anyway', 'More info', 'Run anyway'])
    assert.ok(names.includes(button), `button "${button}" is listed`);
});

test('REQ-4465-5: every picture in the guide exists and has alt text', () => {
  for (const m of section().matchAll(/<img\b([^>]*)>/gi)) {
    const src = m[1].match(/\bsrc="([^"]+)"/);
    const alt = m[1].match(/\balt="([^"]*)"/);
    assert.ok(src, 'img has a src');
    assert.ok(!/^https?:/.test(src[1]), 'pictures are served from this site');
    assert.ok(existsSync(join(root, src[1])), `${src[1]} exists`);
    assert.ok(alt && alt[1].trim().length > 0, `${src[1]} has alt text`);
  }
});

test('REQ-4465-6: download links all use the fixed URL and the guide has one', () => {
  const hrefs = [...html.matchAll(/\b(?:href|action|formaction|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map((m) => decode(m[1] ?? m[2] ?? m[3]));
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
  const t = text(section()) + ' ' + [...section().matchAll(/=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => decode(m[1] ?? m[2])).join(' ');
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
