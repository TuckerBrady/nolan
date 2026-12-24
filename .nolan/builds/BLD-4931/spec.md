# BLD-4931: The download page says what you need before you start

Build: BLD-4931
Spec-Author: Spec agent
Words: 361
Issue: TuckerBrady/nolan-app issue 1592, requirement 1. The app's part has its own record under the same id in nolan-app.

The page says "Invite-only beta" and offers a 232 MB download. It does not say that a person makes an account, waits for someone to let them in, and gets a phrase by email.

## Requirements

- REQ-4931-9a: above each large Download button, before the download, the page says that you need an invite, you make an account, someone lets you in, and a phrase comes by email.
- REQ-4931-9b: it gives no waiting time (owner, 2026-12-23: never promise a time).
- REQ-4931-9c: it always shows, at desktop and phone width, with no sideways scroll. On opening, the Download button is in view at 1920x1080 and at 390x844. (Narrowed after QA round 1, below.)
- REQ-4931-9d: the install guide, the download address and every other word on the page stay as they are.

## Copy (exact)

"You need an invite to use me. Once I'm installed, you make an account with your email. Then someone lets you in, and the phrase that wakes me comes by email."

## Settled questions

- QA round 1 failed the first wording of 9c, "the button still shows without scrolling where it did before". A line above the button moves it down: about 60 to 70 px on a desktop, 123 px on a phone, after the line was made wider. The ticket wants the words before the download, so the move stays. At some window heights the button now needs a short scroll where it did not. 1920x945 (about a full-HD monitor with a browser's own bars), 390x800 and 412x840 were measured. At 1280x800 and 1366x768 it was already below the fold; at 1440x900 and 390x664 part of it showed.
- The guide's own Download link sits under the first button, so the line above that button comes before it. The guide's text is approved word for word and is not touched.
- Merging publishes the page. The owner says yes to the exact words first.
