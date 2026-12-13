# baotq94.github.io

A static Astro personal site. Posts and books live in Markdown collections. GitHub Pages serves the generated HTML and Pagefind search files.

## Local commands

Use Node.js 24 and install dependencies with `npm ci`.

| Command           | Purpose                                                     |
| ----------------- | ----------------------------------------------------------- |
| `npm start`       | Run the Astro development server with live content updates. |
| `npm test`        | Check schemas, Markdown rendering, and content behavior.    |
| `npm run check`   | Check TypeScript and Astro components.                      |
| `npm run build`   | Build the static site in `dist/`.                           |
| `npm run preview` | Serve the production build locally.                         |

To try full-text search locally, run `npm run build` followed by `npm run preview`. The build generates the Pagefind indexes from published article and book content.

## Posts

Organize posts in `posts/Backend/`, `posts/Cloud/`, `posts/Building/`, and `posts/Personal/`.
The loader reads Markdown recursively. Filenames must be unique across folders because URLs use
`/blog/<file name without .md>/`. Use `excerpt` for the description; the body is optional.
Set `status: draft` while writing, then change it to `status: post` to publish. Drafts are validated
but excluded from listings and production pages.

```yaml
---
title: Why I keep a reading log # required, text (quote numbers: "1984")
date: 2026-09-12 # required, YYYY-MM-DD, must be a real date
category: Notes # required, text
status: draft # required, draft or post
excerpt: Short notes compound. # optional
tags: [books, habits] # optional, list of text
lang: vi # optional, language tag (default en); ja/vi get typography tweaks
---
The post body, in Markdown. Rendered at /blog/<file name without .md>/.
```

Use a `mermaid` code fence for diagrams. The browser renders it after the page loads;
prerendered pages keep the source as a fallback. Add `accTitle` and `accDescr` for accessibility.

````markdown
```mermaid
flowchart TD
    accTitle: Project publishing
    accDescr: Review the project before publishing it.
    A[Review] --> B[Publish]
```
````

## Books

Create one `books/<slug>.md` file per book. Its filename is the link target at `/books/#<slug>`. Put the optional review below the front matter. Books are grouped by finish year and ordered by `order`, then by finish date.

```yaml
---
title: Clean Architecture # required, text
author: Robert C. Martin # optional, text
finished: "2025" # required, YYYY or YYYY-MM-DD; the year is the group
order: 1 # optional, whole number from 1; position within the year
summary: Two or three sentences on the book. # required, text
rating: 4 # optional, whole number 1–5
tags: [architecture, dev] # optional, list of text
link: https://www.goodreads.com/… # optional, https URL
lang: vi # optional, language tag (default en)
---
My review. Optional.
```

## Production checks

Run these from a clean checkout using Node.js 24:

```sh
npm ci
npm run format:check
npm run lint
npm run check
npm test
npm run build
npm run test:artifact
npx playwright install chromium
npm run test:browser
```

The artifact check verifies routes, internal links, canonicals, sitemap URLs, list order,
and the destinations inside the compressed search index. Browser tests serve that build on
port 4387 and exercise keyboard search, book links, theme persistence, and the table of
contents at mobile, tablet, and desktop widths.

## GitHub Pages deployment and rollback

In repository **Settings → Pages**, select **GitHub Actions** as the build source.
The CI workflow uses the official Astro action to build and upload the verified
`dist/` directory. Pull requests run verification. A push to `main` that passes
verification also deploys that artifact to <https://baotq94.github.io/>.

After the migration is approved, push the feature branch, open a pull request into
`main`, and merge after verification passes. Check the Actions deployment result,
then open a post, perform a book search, and visit an unknown URL on the live site.

To roll back a release, open a revert pull request against `main` for its merge
or squash commit. Reverting the initial migration restores the previous Angular
build and its deployment workflow together. Review the revert, merge after CI
passes, then verify the Pages deployment and the affected URLs.
