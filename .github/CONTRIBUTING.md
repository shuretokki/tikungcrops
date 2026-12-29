<!-- SPDX-FileCopyrightText: Copyright © 2026 Tri Rianto Utomo -->
<!-- SPDX-License-Identifier: Apache-2.0 -->

# Contributing to tikungcrops

## Reporting a problem or an idea

1. Search existing issues first.
2. Open a new issue and choose Bug report, Feature request, or Documentation request.
3. Fill in each required field. For bugs, include steps a maintainer can follow to reproduce your result.

Use [private vulnerability reporting](./SECURITY.md) for security reports.

## Proposing a change

1. Fork this repository and clone your fork.
2. Create a branch from `master` with a name that describes your change, such as `fix/broken-link`.
3. Make one logical change per commit. Keep generated build output, local files, and secrets out of commits.
4. Run local checks and push your branch.
5. Open a pull request against `master`. Fill in its template and link any issue it closes.
6. Reply to review comments in your pull request and push follow-up commits to your branch.

## Commit messages and pull request titles

Use [Conventional Commits](https://www.conventionalcommits.org/) for commit subjects and pull request titles. Use `type(scope): summary` or omit `scope` when it adds little. Start your summary with a lowercase verb, as in `fix(site): show today's date`.

Release Please reads commit titles on `master`. Use `feat` and `fix` only for changes users can see. Use types such as `docs` or `chore` for documentation or maintenance changes. Mark breaking changes with `!` before `:`.

## Working on tikungcrops

### Set up dependencies

Follow [README prerequisites](../README.md#prerequisites). From your repository root, enter `devenv shell` and run `uv sync`. Inside `site/`, run `pnpm install`.

### Run local checks

Run checks inside `devenv shell`. From your repository root, run `just lint` for Python lint, format, and type checks, `just test` for Python tests, and `just license-check` for REUSE. Run `just typos` for spelling and `just links` for Markdown links.

From `site/`, run these checks:

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm knip
```

For site changes, also run `just site` from your repository root to generate static pages. Start `just site-dev` from your repository root and open a changed page in a browser.

### Write site copy

Site copy is in Indonesian. Ask a fluent Indonesian reader to review copy changes before you submit a pull request.

## Licence

Contributions follow this repository's licensing terms. See [README data and credits](../README.md#data-and-credits) for details.
