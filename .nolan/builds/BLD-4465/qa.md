QA-Verdict: PASS
QA-Commit: 406cceda8b4eef53fba53cdd78e00a8cc4e7b409
QA-Seat: QA agent
QA-Build: BLD-4465
QA-Spec-SHA256: 6ee939a03d85e39d2824198e53b3180800960442df83b127a99526405087db44

# QA round 7 (copy change since round 6 PASS at 2c77100)

## Checked
- Diff 2c77100..406cced: index.html changes only the intro and stop-note lines; tests/install-guide.test.mjs changes the same two lines in COPY and GUIDE_HTML, identical to the page; spec.md copy list, Words (1341 -> 1415, `wc -w` gives 1415) and the new "Copy change after QA round 6" note. metrics.json also changed (qa_round 7, wall time 130), which is build bookkeeping.
- No other text, markup, class or link changed. The old phrases ("three clicks", "signed version", "which is coming") are gone from index.html and the test.
- `node --test`: 14 tests, 14 pass, 0 fail.
- New copy: "It only takes a few clicks." and "That PC can't run me yet." are plain, first person, with no jargon and no emoji. The stop note still says "Please don't turn Smart App Control off", never suggests turning it off, and no longer promises a signed build or anything else.
- spec.md copy list matches the page word for word (all seven lines).
- Playwright, chromium.launch(), 390x844, deviceScaleFactor 1: the document is 390 wide with no horizontal overflow. The heading, intro, three numbered steps, stop note and download link are all visible (opacity 1) and inside 51..339px, with no element clipped (scrollWidth == clientWidth). The screenshot shows the whole guide, including the new endings.

## Findings
- P3 (spec record only): spec.md line 47, in the historical "QA round 1" P3s, was caught by the find-and-replace. It now reads `"It only takes a few clicks. is the spec's exact copy, though ... closer to six clicks`. The quote is unbalanced, and it says the new line is the spec's exact copy, which the round-7 note contradicts. Suggest restoring the original round-1 wording ("It takes three clicks" ...). Neither the page nor the tests are affected.
- P3 (note): the "## Copy (exact, from the spec)" heading now lists build-changed wording. The new "Copy change" note explains this, so it can stay, but "Copy (as shipped)" would be more accurate.

No P1 or P2. PASS.
