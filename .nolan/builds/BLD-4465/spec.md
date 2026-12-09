# BLD-4465: Beta tester install guide (#523, S3-T2)

Build: BLD-4465
Spec-Author: Pierce
Words: 1415
Issue: #523 (epic #521). Spec: Pierce's engineering spec on the issue (2026-11-29, v1.0), copied here as the contract, with build notes after it.

## Contract (from the issue)
- A section with id `install-help` on the download page, directly under the Download button, opened by the link "Windows warned you? Here's what to do."
- Whole guide visible at once, no tabs: three numbered steps and one stop note, in the copy below, in NOLAN's first-person voice.
- The stop note never advises turning Smart App Control off.
- The guide's Download link uses the same fixed URL as the button. Nothing links to GitHub release pages except that URL.
- One labels file, `install-labels.json`, holds every quoted Windows or browser label; the copy may quote no other label.
- A README note says steps 1 and 2 go when a signed installer with reputation ships (S3-T4); step 3 stays.

## Copy (exact, from the spec)
- Link: "Windows warned you? Here's what to do."
- Heading: "Installing me while I'm new"
- Intro: "Windows doesn't know me yet, so it asks you to be sure. It only takes a few clicks."
- Step 1: "If your browser says the download "isn't commonly downloaded", choose Keep. In Edge, click the three dots next to it, then Keep, then Show more, then Keep anyway."
- Step 2: "Open it. If Windows says "Windows protected your PC", click More info, then Run anyway."
- Step 3: "I install myself and open on my own. Setting me up takes about three minutes."
- Stop note: "If Windows says Smart App Control blocked me, stop there and tell Tucker. Please don't turn Smart App Control off. That PC can't run me yet."

## Requirements and tests (tests/install-guide.test.mjs, node test runner, no browser)
- REQ-4465-1: `#install-help` exists as a section, with exactly three numbered steps (an ordered list of three items) and one stop note. (S3-R6)
- REQ-4465-2: the page has the link "Windows warned you? Here's what to do." pointing at `#install-help`, placed in the hero next to the Download button, and the section comes straight after the hero.
- REQ-4465-3: the section's text is exactly the copy above (heading, intro, three steps, stop note, then the Download for Windows link) and nothing else, with no part hidden.
- REQ-4465-4: every quoted label and every button name in the guide is listed in `install-labels.json`, and every label in that file appears in the guide.
- REQ-4465-5: every image in the guide exists on disk and has non-empty alt text.
- REQ-4465-6: every download link on the page equals the fixed URL; no link points at github.com/.../releases other than that URL; the guide has its own Download link.
- REQ-4465-7: the guide has no emoji and none of the jargon words (installer, executable, .exe, SmartScreen) in its prose.
- REQ-4465-8: nothing in the guide tells the person to turn Smart App Control off (no "turn off/disable/switch off ... Smart App Control" instruction except the "don't").

## Build notes (Claude Project, 2026-12-09)
- Screenshots are owed. The spec asks for one real screenshot per step, taken on a clean Windows 11 account; the cloud cannot take one, and a mocked-up Windows dialog would mislead. The guide ships text-only; REQ-4465-5 checks any picture added later. Labels in `install-labels.json` carry `checked: null` until someone checks them on a real PC (Chrome's wording for low-reputation downloads has moved over time; Edge's flyout matches the spec).
- Look: the spec says the look needs /design and no DESIGN LOCKED pick exists on #523. I used the page's existing glass card, number circles and fine text, nothing new. T-Bot can restyle without changing the contract.
- The hero's approved "unknown publisher" line stays as it is (Tucker approved it 2026-11-17); the guide link is added after it.
- Publishing: merging publishes the page. The spec says Tucker gives his yes to the exact text before publish, so the PR says not to merge without it.
- Proof runs (clean Windows 11 tester in Edge and Chrome, Smart App Control check) are PC/human runs, recorded in the S3 report, not in this PR.

- REQ-4465-9: the README says steps 1 and 2 and the stop note go once a signed installer ships (S3-T4), and step 3 stays.

## QA round 1 (FAIL, P2) and fixes
- P2: a wrong page could pass: extra paragraphs (even one advising to turn Smart App Control off) or a hidden intro went unnoticed. Fixed: REQ-4465-3 pins the whole section text and bans hidden parts; REQ-4465-8 scans the whole section.
- P3s taken: hrefs read in any quoting (REQ-4465-6); README test pinned to the exact removal sentence as REQ-4465-9; the link colour rule no longer touches the hero's existing "Join the beta" link; the steps list has role="list" for VoiceOver.
- P3s left: the hero guide link is a text link under 24px tall (spaced, like the page's other inline links); "It only takes a few clicks. is the spec's exact copy, though the Edge path plus the Windows window is closer to six clicks: flagged for Tucker's read of the text.

## QA round 2 (FAIL, P2) and fixes
- P2: a hidden guide part still passed (sr-only class, a stylesheet rule, inline style, inert). Fixed: a separate REQ-4465-3 test allows only the guide's own classes, bans hidden/inert/aria-hidden/inline style in the section, and fails on any stylesheet rule for the guide's classes that hides (display none, visibility, opacity 0, clip, 0/1px sizes, text-indent, scale 0). Checked with six wrong pages, each now fails.
- P3-1 taken: a test pins the approved hero line and that no new colour rule reaches the hero links.
- P3 left: a releases URL inside a script or onclick isn't read (the page has none).

## QA round 3 (FAIL, P2) and fixes
- P2: a pattern ban can't see every way to hide or add text (a ::after content rule, structural selectors, title attributes, font-size:0px, a closed details). Fixed with allow-lists and pins: the section may hold only div/h2/p/ol/li/a/img with class/id/href/role/aria-labelledby/src/alt and the guide's own classes; the guide's CSS rules are pinned exactly; the page's whole style and script text are pinned by SHA-256 (README says how to re-check the guide and update them); no outside stylesheet or script; no script names the guide. The Smart App Control scan covers attribute values. Each of QA's wrong pages now fails.
- P3s taken: <IMG> in any case; links read from href, action, formaction and src; labels match as whole words (an extra "Run" label fails).
- Cost, accepted: any later style or script change must update the two pins after looking at the guide. nolan PR 1 (the brain, BLD-4414) also adds an outside script (brain3d.site.js), so whichever of the two merges second allows that file by name in the test and pins it by hash.

## QA round 4 (FAIL, P2) and fixes
- P2: any id inside the guide could pick up a page rule (#core covers the card), and inline styles or on-event handlers elsewhere on the page sat outside the pins. Fixed: the only id in the guide is install-help-title, the only role is list, the section tag is pinned; no on-event attribute anywhere on the page; every inline style on the page must be a reveal delay (--d:N), as all are today.
- P3 left: an element elsewhere on the page reusing a positioned rule could still cover the guide; that needs a visible edit a reviewer would see.

## QA round 5 (FAIL, P2) and fix
- P2: the in-section allow-list was read by regex and misread HTML comments, unquoted and upper-case attributes, and javascript: links. Fixed as QA suggested: the guide's exact HTML is pinned (GUIDE_HTML), updated in the same change when pictures or a design pick land. Each of QA's wrong pages now fails.

## Copy change after QA round 6 (coordinator, 2026-12-09)
- Wording is the build's call. Two lines changed from Pierce's draft: the intro now says "It only takes a few clicks." (the Edge path plus the Windows window is about six clicks, not three), and the stop note ends "That PC can't run me yet." (no promise of a signed version; signing #525 is not in V1). The copy list above shows the shipped text.

## Out of scope
Signing (S3-T4, #525), Mac, an in-app guide, translation, screenshots (owed, above).
