# Pre-publish checklist for posts

Run this before any Wednesday post goes live. It's built from how the Dec 9, 2026
"Why we forget" post actually shipped (commit `f55488a`). Anything pushed to
`main` is live in about a minute, so every box gets ticked **before** that push,
not after. Nothing is published, posted or emailed without Cameron's explicit OK.

## 1. The claims

- [ ] Every factual claim was checked against the primary paper itself (the full
      text where we can get it, not just the abstract or a press release).
- [ ] The main study is linked by its DOI (a `https://doi.org/...` link) in the
      Sources list at the bottom, with authors, title, journal and date.
- [ ] Every other paper the post leans on is in Sources too, each with a one-line
      note on why it's there.
- [ ] Any claim we couldn't verify has been cut, not softened.
- [ ] Numbers match the paper exactly (sample sizes, percentages, timepoints).
- [ ] Animal results are clearly labelled as animal results. Nothing in mice is
      written as if it were shown in people.
- [ ] Correlation isn't described as cause.
- [ ] Where the authors are guessing or flagging a hypothesis, the post says so.
- [ ] Diagrams or interactive demos that are illustrative (not plotted from the
      paper's data) say "schematic" on them.

## 2. The writing

- [ ] A sharp reader outside neuroscience can follow it without looking anything up.
- [ ] An expert would trust it: no overstatement, limitations stated plainly.
- [ ] It sounds like Cameron. No hype words, no filler.
- [ ] Cameron has read the final version end to end and OK'd it.

## 3. The post page itself (`posts/<slug>.html`)

- [ ] Headline, short summary (the "dek"), date and read time are final.
- [ ] Byline links to the author page (`../authors/<author>.html`, `rel="author"`).
- [ ] The preview card image (`img/<slug>-thumb.png`, 1200 x 750, house style) is
      in place, with alt text describing it.
- [ ] The sharing details match the headline and summary, so the link previews
      correctly on Bluesky, Substack and in search results: `<title>`, meta
      description, `og:*` and `twitter:*` tags, `article:published_time`, and the
      JSON-LD `BlogPosting` (headline, description, datePublished, image).

## 4. The six places a post has to appear

If any of these is missed, readers or search engines won't find the post, and the
site watchdog raises an alert.

- [ ] **Homepage** (`index.html`): the new post takes the Featured slot. The
      previous featured post moves to the top of "More deep dives" and the oldest
      one there drops off.
- [ ] **Articles page** (`posts.html`): a new `post-card` at the top of the list
      (just after `<!-- POSTS-LIST-START -->`), with the same title, summary,
      date, read time and author.
- [ ] **RSS feed** (`feed.xml`): a new `<entry>` at the top, and the feed's
      `<updated>` date bumped.
- [ ] **Sitemap** (`sitemap.xml`): the new post's `<url>` added, and the
      homepage's `<lastmod>` bumped.
- [ ] **Site search** (`search-index.json`): rebuilt with
      `python3 -I .github/scripts/build_search_index.py`.
- [ ] **Author page** (`authors/<author>.html`): the post at the top of the
      author's list, rebuilt from `posts.html` with
      `python3 -I .github/scripts/build_author_archives.py`.

If the post has a companion demo on the Lab page (`lab.html`), the Lab page and
the post link to each other.

## 5. Final checks before it goes live

- [ ] The built-in checks pass:
      - `python3 -I .github/scripts/check_internal_links.py` (no broken links or images)
      - `python3 -I .github/scripts/check_author_consistency.py` (author pages consistent)
      - `python3 -I .github/scripts/build_search_index.py --check` (search index in sync)
- [ ] The headline and summary read the same everywhere (post, homepage, Articles
      page, feed).
- [ ] Cameron has given an explicit OK to publish.

## 6. After it's live

- [ ] Open the live post, the homepage and the Articles page and check they look right.
- [ ] The site watchdog (`site-watchdog.yml`) runs about two minutes after a push.
      Check it came back green (no alert issue opened).
- [ ] Substack and Bluesky cross-posts drafted and shown to Cameron. Nothing goes
      out without Cameron's OK.
