# Contributing to Orbit

Fork the project, create a branch and follow the install steps in the README. After editing content scripts, reload the extension and refresh the site. Open a pull request with a short explanation, test results and a screenshot or clip for visual changes. Remove names, prompts, account information and private chats from screenshots.

## Checks

Run `node --test` and `python3 scripts/package.py`. Automated tests check manifest scope, parsing, reduced motion defaults and renderer geometry with a simulated drawing context. They do not test the live site.

Before submitting UI changes, check these cases in Chrome.

- Switch scenes on a new chat and an existing conversation. Resize the window and toggle the sidebar.
- Type a multiline prompt, select text, scroll and check that composer controls remain clickable.
- Brush snow away, then verify it builds back up with motion enabled.
- Disable motion and check that the scene stays still. Switch tabs and return.
- Turn Orbit off and refresh. Confirm the overlay stays off.

If effects overlap, disable older copies. If snow is missing, check the selected scene and intensity, refresh the page and report whether the composer was visible. Include your browser version and window size.

Keep rendering local and avoid reading message contents. Discuss new permissions in an issue before proposing them.
