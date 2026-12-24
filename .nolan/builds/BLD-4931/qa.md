QA-Verdict: PASS
QA-Commit: 6d60b4fe53d01f668d3aed1bfc71681318a64813
QA-Seat: QA agent
QA-Build: BLD-4931
QA-Spec-SHA256: 968a1cf1be4c697df9be1be94a604dbb7d4825c335ce76d438233f5a48916f71

Three independent reads, each by a fresh QA agent kept apart from the build.

- Read 1, FAIL at 64220b5, one P2: the new line pushed the Download button out of view at some window heights, against the spec's first wording. The line was made wider, and the spec now says plainly where the button stays in view and where it does not.
- Read 2, PASS at d3a3e6c with two P3s, both on the exactness of that sentence. Fixed.
- Read 3, PASS at 6d60b4f, no findings.

Ran: node --test, 21 of 21. Eight planted faults each made a test fail. The page was measured at 18 window sizes with no sideways scroll.

Not read: the published page, real phones, a person who has never seen NOLAN.
