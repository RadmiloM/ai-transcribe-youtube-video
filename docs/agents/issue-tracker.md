# Issue tracker: GitHub

Issues and specs for this repo live in GitHub Issues for `RadmiloM/ai-transcribe-youtube-video`. Use the `gh` CLI for all operations.

## Conventions

- **Create an issue:** `gh issue create --title "..." --body "..."`
- **Read an issue:** `gh issue view <number> --json number,title,body,labels,comments`
- **List issues:** `gh issue list --state open --json number,title,body,labels,comments`
- **Comment on an issue:** `gh issue comment <number> --body "..."`
- **Apply labels:** `gh issue edit <number> --add-label "..."`
- **Remove labels:** `gh issue edit <number> --remove-label "..."`
- **Close an issue:** comment with the resolution, then run `gh issue close <number>`
- **Sub-issues:** use `gh issue create --parent <parent>` or `gh issue edit <parent> --add-sub-issue <child>` when supported
- **Blocking dependencies:** use GitHub issue dependencies with `gh issue edit <child> --add-blocked-by <blocker>` when supported; otherwise put `Blocked by: #<n>` near the top of the child body

Infer the repository from the git remote. Before the first issue operation in a session, run `gh repo view --json nameWithOwner` and verify the result is `RadmiloM/ai-transcribe-youtube-video`.

## Pull requests as a triage surface

**PRs as a request surface: no.**

Do not treat external pull requests as issue-tracker requests.

## When a skill says to publish to the issue tracker

Create a GitHub issue in `RadmiloM/ai-transcribe-youtube-video`.

## When a skill says to fetch the relevant ticket

Read the GitHub issue with `gh issue view <number> --json number,title,body,labels,comments`.
