# BLD-4984: The download page asks for a paid Claude plan and promises only what setup has

Build: BLD-4984
Spec-Author: Spec agent
Issue: TuckerBrady/nolan-app issue 1593, requirements 1, 2 and 6, the page's part. The app's part is BLD-4983 in nolan-app. The requirements are the ticket's own, taken by the builder thread and recorded under the spec seat.

Setup connects Claude only, and a free Claude account cannot be used. The page said "Free to start: a free Gemini key is all you need", listed ChatGPT, Gemini, Grok and an AI on your own computer, and said keys are used.

## Requirements

- REQ-4984-1: the line above each large Download button, so before any download, says that a paid Claude plan is needed.
- REQ-4984-2: the page promises, as there today, no AI, key or free start that first run does not have. The section that is marked as still coming is left as it is.
- REQ-4984-3: the Claude section says the need in the same words as the app's first connect screen, and links to where a Claude account is made and to Claude's plans, the same two addresses as the app.
- REQ-4984-4: no price is named. The install guide, the download address and every word not listed below stay as they are.
- REQ-4984-5: the Download button is where it was at 1920x1080, 1280x800 and 390x844, and nothing scrolls sideways.

## Copy (exact), old and new

1. Search description: "It uses the AIs you already have, remembers how you work, and nothing leaves without your OK." is now "It works with your paid Claude plan, remembers how you work, and nothing leaves without your OK."
2. Link description: "One place for every AI you use, with a memory you can read, and nothing leaves without your OK." is now "It works with your paid Claude plan, has a memory you can read, and nothing leaves without your OK."
3. Under the greeting: "One place for every AI you use." is now "I work with your Claude plan."
4. Above both Download buttons: "You need an invite to use me." is now "You need an invite and a paid Claude plan."
5. How it works: "I run a small team of AIs and pick the right one" is now "I run a small team of helpers and pick the right one".
6. Step 2: "hand each part to the AI best suited for it" is now "hand each part to the right helper".
7. Trust: "Your keys stay on your computer. The keys that connect me to your AI accounts are stored on your own computer, not on any server of ours." is now "Your Claude password stays with Claude. You sign in on Claude's own page. I never see your Claude password."
8. The AI section: "Works with the AIs you already have", "Bring the AI you like. Or several.", its line, the list of five and "Free to start: a free Gemini key is all you need." are now "Works with Claude", "Bring your Claude plan.", "You need a paid Claude plan. The free one doesn't work with me." and "New to Claude? Make a Claude account. No paid plan yet? See Claude's plans."

## Settled questions

- Other AIs can still be added later in the app's own settings. The page is about what a new person gets in setup, so it does not name them.
- "Your AIs in one place" stands under "None of this is in today's download yet" and stays.
- QA read 1 failed the first wording of item 7, "I never see your password": the NOLAN account a person also makes has a password of its own, which goes to NOLAN's account service. The line now names Claude's.
- The list's own two style rules went with it, so the style pin in `tests/install-guide.test.mjs` is new. The guide was looked at whole at 1280 and 390 wide first.
- `tests/what-you-need.test.mjs` pinned the old line above the buttons and is rewritten for the new one.
- Merging publishes the page. The owner says yes to the exact words first.
