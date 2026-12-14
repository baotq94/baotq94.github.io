---
name: git-workflow
description: Commit, push, open a pull request, or merge when the user requests that action.
---

# Git workflow

## Identify the requested action

During editing and review, leave changes in the working tree. Apply delivery instructions to the changes the user has identified. If the user requests several actions together, carry them through in order.

| Request   | Finish when                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------------ |
| Commit    | The requested changes are committed locally.                                                                       |
| Push      | The intended commits are on the remote feature branch. Pushing also updates any open PR for that branch.           |
| Open a PR | The feature branch is pushed and a PR targeting `main` is open. Reuse an existing PR for the same branch and base. |
| Merge     | The requested PR has passed required checks and reviews, and GitHub confirms the merge.                            |

## Prepare the commit

1. Inspect the current branch, remote, and staged and unstaged diffs. Preserve unrelated work, including changes the user has already staged.
2. Continue on the existing feature branch for the task. When creating a new branch, fetch `origin` and start from `origin/main`. Use a lowercase name such as `feat/book-search`.
3. Review the intended changes for scope, secrets, and accidental generated files. Run the relevant [local development checks](../local-development/SKILL.md#verify-the-result).
4. Stage the files or hunks belonging to the request and inspect the staged diff. Use an English Conventional Commit message such as `docs: clarify local setup`. Supported types are `feat`, `fix`, `chore`, `docs`, `refactor`, and `test`, with an optional scope.

## Push or open a pull request

Inspect the outgoing commits before pushing. For the first push, use `git push -u origin <branch>`. Deliver changes to `main` through a pull request and preserve shared branch history.

For a requested PR, summarize the change and the checks actually run in English. With `gh pr create`, pass multiline descriptions using `--body-file`. Verify the PR's head, base, and CI status. If a remote operation returns an ambiguous result, check GitHub before retrying.

## Merge a requested pull request

1. Confirm the PR targets `main`, inspect the final diff and head commit, and verify required checks and reviews for that revision. Resolve blocking failures within scope and respect branch protection.
2. Use the repository's configured merge method. Prefer squash when several methods are available and the user has expressed no preference.
3. Verify the merge on GitHub. Fast-forward local `main` when the working tree permits it. Merging triggers GitHub Pages deployment, so report deployment status separately from the merge.

Report the branch, commit, PR link, and check results as applicable to the requested action.
