# How The Neuroscience Review site works

*Plain-language guide, current as of December 9, 2026. It replaces the June setup notes (the old README, HANDOFF.md and NEXT-STEPS.md), which described a two-post site that no longer exists.*

## The short version

The site is a set of plain web pages stored in the GitHub repository `camhunterton-del/neuroscience-review`. GitHub Pages serves them at **theneuroreview.com**. There is no build step and no database. Whatever is on the `main` branch is what readers see, and a change goes live about a minute after it lands there.

## What's on the site

- **Wednesday deep dives** (`posts/`, 25 so far). Paper breakdowns and first-principles explainers, plus Commons pieces by contributors. Most recent: "Why we forget" (Dec 9).
- **Research briefs** (`news.html`). Short, verified news items, filterable by topic. The latest ones also appear in the Research Briefs rail on the homepage.
- **The Lab** (`lab.html`). Interactive demos, often paired with a post, plus the 3D brain, neuron and synapse explorers and three quick tools (blind spot, reaction time, Stroop).
- **Reader paths.** Start here, Topics, Brain myths, Resources (books, podcasts, conferences, journals), the Funding finder, and search.
- **Contributors.** The Commons, Write for us, author pages (`authors/`, built from `_template.html`), and The Paper That Hooked Me Q&A column.
- **Trust pages.** About, How we fact-check (`trust.html`), disclaimer, privacy, terms.

## How a new post goes live

Posts are now added by hand in Claude Code and committed straight to `main`. A new post touches about eight files: the post page itself, a thumbnail in `img/`, the homepage, the All articles list (`posts.html`), the RSS feed (`feed.xml`), the sitemap, the search index, and the author's page. A paired Lab demo is a separate change to `lab.html`.

The older method (stage the post on its own branch, then let a dated scheduled job merge it on Wednesday morning) was retired, and its leftover jobs were removed on December 9. They are still in the repository's history if ever needed.

## How research briefs go live

By hand. The automatic daily news job was switched off on November 24 because the paid AI key behind it had run out and it had quietly stopped publishing in late October. Briefs are now found, checked against the paper, and added to `news.html` and the homepage rail in a Claude Code session.

## What runs on its own

- **Site watchdog**, every 6 hours and after every change to `main`. It checks that every page loads, links and images resolve, briefs are in date order, author pages agree with each other, the search index is current, and the feed and sitemap are valid. If anything fails it opens an issue on GitHub, and it closes the issue once the problem is fixed. All checks passed on December 9.
- **Lab smoke test**, whenever the Lab or 3D explorers change. A robot browser opens them to confirm they still start.

## What is switched off (manual only)

- **Daily morning digest** (contributor outreach, inbox reply drafts, subscriber and Bluesky numbers): off since November 24. Outreach and reply sweeps are done by hand.
- **Newsletter send** through Buttondown: manual only, and a manual run creates a draft by default rather than emailing anyone.
- **Bluesky auto-posting**: only ran inside the news job, so it is off too.
- **Outreach, ledger refresh, subscriber activation**: manual buttons in GitHub's Actions tab.

## Where readers follow along

- Email newsletter: Buttondown (the signup forms on the site point there).
- Substack: theneuroreview.substack.com. Nothing in the repo posts there; it's done by hand.
- Bluesky: theneuroreview.bsky.social.
- RSS: theneuroreview.com/feed.xml.

## Other documents in the repo

- **POSITIONING.md**: still the voice and editorial-standards doc.
- **THE-PAPER-THAT-HOOKED-ME-questions.md**: the question set for that column.
- The June notes (HANDOFF.md, NEXT-STEPS.md) and the old publishing template were removed on December 9, since they described the retired setup.
