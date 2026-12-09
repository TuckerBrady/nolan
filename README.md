# NOLAN site

The one-page download site for NOLAN (GitHub Pages). Everything is in `index.html`.

## Install guide (`#install-help`)

The section "Installing me while I'm new" sits right under the hero's Download button and walks a beta tester past the warnings an unsigned download gets: step 1 the browser's download warning, step 2 Windows' "Windows protected your PC" window, step 3 what happens next, then a stop note for Smart App Control.

- Every Windows or browser label the guide quotes lives in `install-labels.json`. When a label changes on a real PC, update that file and the guide together; set `checked` to the date you saw it.
- Pictures for each step (one real screenshot per step, cropped to the dialog, button outlined) are still owed; add them under `images/install/` with alt text, and update GUIDE_HTML in the test in the same change.
- **When a signed installer with reputation ships (S3-T4), remove steps 1 and 2 and the stop note.** Keep step 3.

## Checks

The install guide test pins the exact text of the page's `<style>` and `<script>` blocks (STYLE_SHA256, SCRIPT_SHA256 in `tests/install-guide.test.mjs`), because a style or script can hide part of the guide where a static check can't see it. After any style or script change, open the page at desktop and phone width, check the whole guide shows, then update the two pins.


`node --test` (no install needed). Download links must all be the fixed `releases/latest/download/NOLAN-Setup.exe` URL; the button downloads and never opens a GitHub page.
