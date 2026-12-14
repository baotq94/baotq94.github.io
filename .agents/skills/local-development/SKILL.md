---
name: local-development
description: Make and verify local changes to this Astro site.
---

# Local development

## Understand the request

For a question or review, explain what you found and wait for a request to edit. For a requested change, inspect the working tree, applicable repository guidance, relevant source, and existing tests. Identify the expected result and how to check it. For a bug, reproduce the problem or find direct evidence in the code before choosing a fix.

## Make the change

- Follow existing patterns and preserve unrelated edits. Format the files you change using the repository's Prettier configuration.
- Use the Node.js version in `mise.toml` and npm with the committed lockfile.
- Keep posts in `posts/**/*.md` and books in `books/*.md`. See the [README](../../../README.md) for front-matter examples.
- Keep Astro pages usable as static HTML when adding browser interactions. Preserve build-time Markdown sanitization and keep secrets out of source files and client assets.

## Verify the result

Run `git diff --check` and `npm run format:check` for every change. Choose the additional checks that exercise the affected behavior.

| Change                                        | Additional checks                                                                                                      |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Documentation                                 | Review the edited instructions, examples, and links.                                                                   |
| Posts, books, or Markdown parsing             | Run `npm run test:posts`.                                                                                              |
| Astro components                              | Run `npm run check` and `npm run build`.                                                                               |
| Routes, content, search, or deployment output | Run `npm run build`, then `npm run test:artifact` and `npm run test:browser`.                                          |
| Visible UI                                    | Preview the affected page. Check the interaction, accessibility, viewport sizes, and languages relevant to the change. |

Add a regression test when existing coverage misses the behavior being fixed. If a check fails, investigate the cause, fix issues introduced by the change, and rerun the affected checks.

### Full production checks

For a full verification run, use a clean checkout with the project's mise environment active.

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

## Finish local review

Read the final diff for unintended changes and compare the observed behavior with the request. Report what changed, which checks passed, and any failures or limits on verification.

Leave edits in the working tree for review. When the user explicitly requests a commit, push, pull request, or merge, follow the [Git workflow](../git-workflow/SKILL.md) for the requested action.
