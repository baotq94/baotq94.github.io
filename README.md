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

## Deploy

`.github/workflows/deploy.yml` runs `npm ci` → `npm run build` → GitHub Pages when:

- anything is pushed to `main` (a direct push, or merging a PR into `main`)
- it's started by hand: Actions tab → _Deploy to GitHub Pages_ → _Run workflow_
