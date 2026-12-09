# Social outbox

- To post: add one JSON file per post to `outbox/` in a pull request.
- Nothing posts while the pull request is open; a check only confirms the files are valid.
- Merging into `main` posts them (Bluesky and Instagram), then moves each file to `posted/` with the live link.
- Format and secrets: see `.github/scripts/social_outbox.mjs`.
- Substack and YouTube have no posting route here; they are done in the browser.
