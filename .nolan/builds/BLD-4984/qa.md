QA-Verdict: PASS
QA-Commit: 3d6e7c56da957da4c4b43374912e4680bd86a2f3
QA-Seat: QA agent
QA-Build: BLD-4984
QA-Spec-SHA256: 3b9c537f945d14d992d7da2a3890ab9e840602b981e63293c223e074b6a783db

Three independent reads, each by a fresh QA agent kept apart from the build.

- Read 1, FAIL at 850e3d8: one P2, the card "I never see your password" was not true of the NOLAN account's own password; two P3s, tests that missed some planted promises and a metrics count. Fixed.
- Read 2, PASS at a18a456, no findings.
- Read 3, PASS at 3d6e7c5, no findings: the account link is now Claude's front page, the same as in the app. 5 planted link changes, all caught.

Ran: node --test, 26 of 26. Planted faults: 21 in read 1 (16 caught), 16 in read 2 (all caught, the 5 missed before among them). The page was measured at 1920x1080, 1280x800, 390x844 and 320x640 against main: the top Download button is in the same place and nothing scrolls sideways.

Not read: the published page, Claude's own pages behind the links, real phones, other browsers.
