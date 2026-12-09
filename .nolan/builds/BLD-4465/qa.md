QA-Verdict: PASS
QA-Commit: 2c7710065316350936f4df3e4c1c22782650b11e
QA-Seat: QA agent
QA-Build: BLD-4465
QA-Spec-SHA256: 9e60de21f3764efba359ac27a0fb760cd64b110aad816723dfaa922b67774787

# QA round 6: BLD-4465 Beta tester install guide (#523)

Result: no P1 and no P2. The guide section, its CSS, and the page's style and script text are pinned. Every wrong page I could make pass needs a visible, deliberate edit outside the guide section, so each one is P3 under the grading rule. The correct page passes all 14 tests (`node --test`: 14 pass, 0 fail).

## 1. Requirements (REQ-4465-1..9)
| REQ | Met | Proven by test | Notes |
|---|---|---|---|
| 1 section, 3 steps, 1 stop note | yes | yes | Also pinned by GUIDE_HTML |
| 2 link in hero CTA row, section straight after hero | yes | yes | Hero line pin also holds |
| 3 exact copy, nothing hidden | yes | yes (within the guide) | See P3-1..P3-3 for hides from outside the guide |
| 4 labels file in step with the guide | yes | yes | 7 labels, all `checked: null` |
| 5 images exist with alt | n/a (text-only) | yes (empty loop today) | Pinned HTML means adding a picture also updates GUIDE_HTML |
| 6 fixed download URL everywhere, guide has its own | yes | yes | 3 links, all FIXED |
| 7 no emoji or jargon | yes | yes | |
| 8 never says turn SAC off | yes | yes (guide only, by spec) | |
| 9 README removal note | yes | yes | |

## 2. Mutation checks (copies in /tmp/qa4465r6, repo untouched)
Each wrong page was run through `node --test` and, where it passed, loaded in Chromium to confirm the guide really disappears.
- Failed as they should: an SVG `<script href>` placed before an existing `</script>` (the script hash changes); `<svg><style>@import</style>` (the style hash changes).
- **Passed the tests, and the guide was gone or broken in Chromium:**
  - **P3-1, the outside-file guard has gaps.** These two get past "no outside stylesheet/script":
    - `<link rel="&#115;tylesheet" href="x.css">`: the `rel` value is written with an HTML entity, which the regex doesn't decode. The stylesheet loads and the guide is hidden.
    - `<svg width="0" height="0"><script href="x.js"/></svg>` (or `xlink:href`) placed after the page's last `</script>`: the script loads and runs, and here removed `#install-help`. The self-closing tag is never caught by the `blocks('script')` hash, and the "no outside script" check only looks for `src=`.
    - Each needs a new line in index.html plus a new file. That is visible in review, so P3. Suggested fix: decode entities before checking `<link>`, or allow only `rel="icon"`. Also ban `href`/`xlink:href` on `<script>`, or check that the count of `<script` opening tags equals the count of `</script>` closing tags.
  - **P3-2, wrappers outside the guide.** All of these pass and hide the whole guide; each is a visible edit outside the pinned text:
    - a `<!--` after the hero's CTA row with a `-->` after the guide;
    - the same wrap with `<noembed>…</noembed>`;
    - `hidden` on `<main>`;
    - a declarative shadow root (`<template shadowrootmode>` with a named slot, plus `slot` on the hero).
    - Pinning the exact hero-to-guide join, or banning `<!--`, `noembed`/`noframes`/`template` and `hidden`, would close most of these cheaply.
  - **P3-3, the anchor can be redirected.** These pass and break the "Windows warned you?" link:
    - a second, unquoted `id=install-help` earlier in `<main>` (REQ-1 counts only `id="install-help"`), so the anchor jumps to the decoy;
    - `<base href="https://example.com/">`, which sends the guide link off-site;
    - `<meta http-equiv="refresh">`, which sends the whole page away.
  - A Smart App Control "turn it off" paragraph elsewhere on the page passes, as the spec scopes REQ-8 to the guide. Noted, not graded.
  - **P3-4, fonts are outside static reach.** A swapped `fonts/*.woff2` (for example, GSUB substitution) could change rendered words. It shows in review only as "binary file changed", but it is a deliberate change to an unrelated file and hits the whole page. Optional fix: pin the font hashes.

## 3. Copy
- Link, heading, intro, steps 1-3 and the stop note match issue #523 section 5 and spec.md word for word (checked by script against the issue body), and match the page.
- The approved hero line is unchanged from origin/main: the diff removes no lines from index.html. The guide link is a new `<p class="fine">` after it.

## 4. Accessibility and rendering (Playwright, chromium.launch(), deviceScaleFactor 1)
At both 1280x900 and 390x844:
- **Visible and in order:** the guide is fully visible. It starts exactly at the hero's bottom (1026 at 1280 wide, 844 at 390). Nothing overflows sideways, and there are no console errors.
- **Accessibility tree:**
  - a region named "Installing me while I'm new";
  - an h2, right after the h1;
  - a list of 3 items, with the role kept despite `list-style:none`;
  - the stop note as a paragraph, and the "Download for Windows" link pointing at the fixed URL.
- **Keyboard:** Tab reaches "Windows warned you? Here's what to do." and it shows a 2px focus ring (#cfe0ff). Enter moves to `#install-help`, with the heading 29px from the top. The header is position:absolute, so it covers nothing.
- **Contrast:** text colours are #eef3fb, #b9c4d6 and #8f9bb0 on a near-black background (#03060c). The lowest, about 7:1, passes AA.
- **Known P3 carried over:** the guide link and the guide's Download link are text links 19px tall. They sit on their own lines with clear spacing, so they meet the 2.5.8 spacing exception, but they are small to tap.

## 5. Recorded gaps
All are honest gaps, not hidden defects. They must stay open on #523 or the S3 report:
- **Screenshots:** issue section 4 says each step has a real screenshot. This is a spec item this build does not deliver, and it is declared. A mocked Windows dialog would be worse. REQ-5 plus the GUIDE_HTML pin handle adding them later. #523 should not be closed until the pictures land or Tucker waives them.
- **Design:** there is no /design pick, so the guide reuses the page's existing styles. That is reasonable, and a later restyle must update GUIDE_HTML, GUIDE_CSS and STYLE_SHA256, as the README says.
- **Labels with `checked: null`:** accurate, since nobody has looked on a real PC. The Chrome wording risk is noted.
- **Tucker's yes before merge:** no PR for this build exists yet on TuckerBrady/nolan. When one is opened, its title or body must say not to merge without Tucker's yes on the exact text, as PR 1 does.
- **Pins and nolan PR 1:** PR 1 (BLD-4414, open) deletes the inline brain script and the `brain-data` block and loads `brain3d.site.js`. Whichever PR merges second must allow that file by name and update SCRIPT_SHA256 (and STYLE_SHA256 if PR 1 touches styles). This is recorded correctly in spec.md and the README.
- Proof runs (Edge, Chrome, the SAC check) are PC tasks for the S3 report, as recorded.

## Grades
- P1: none.
- P2: none.
- P3:
  - P3-1: entity-encoded `rel` and an SVG `<script href/>` get past the outside-file guard;
  - P3-2: comment, noembed, hidden and shadow-DOM wrappers hide the guide;
  - P3-3: a decoy id, `<base>` or a meta refresh redirects the anchor;
  - P3-4: fonts are not pinned;
  - carried over: 19px links, and "three clicks" against roughly six clicks on the Edge path.
