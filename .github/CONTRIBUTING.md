<!--
   - This Source Code Form is subject to the terms of the Mozilla Public
   - License, v. 2.0. If a copy of the MPL was not distributed with this
   - file, You can obtain one at http://mozilla.org/MPL/2.0/.
   -->

# Contributing to Zen

Thanks for wanting to help. This page covers how work gets filed and reviewed
here. For the branch layout and how to build Zen locally, read
[docs/contribute.md](../docs/contribute.md) first, and please read the
[Code of Conduct](../CODE_OF_CONDUCT.md).

## Reporting something

- **A bug** goes in [Issues](https://github.com/zen-browser/desktop/issues/new/choose).
  The form asks which component it affects, that answer puts the issue in the
  matching milestone automatically, which is how the project tracks work per
  area. Pick `Other` if nothing fits.
- **An idea or feature request** goes in
  [Discussions](https://github.com/zen-browser/desktop/discussions), not Issues.

Either one can be the thing a pull request references.

## Pull requests

### Title

Title your pull request:

```
gh-<number>: short description of the change
```

where `<number>` is the issue or discussion the change addresses:

```
gh-8309: Keep Essentials in place when moving them to a new window
gh-16633: Add spring animation to the create new button
```

This is enforced. A pull request whose title does not name a real issue or
discussion, and which does not already link one from its body, gets a comment
explaining why and is closed. Nothing is lost when that happens. Rename the
pull request and reopen it, and the check passes. If the change genuinely has
no report behind it, ask a maintainer to add the `skip-title-check` label.

When the title names an issue, `Closes #<number>` is appended to the body for
you, so the issue closes on merge. Discussions cannot be closed by a pull
request, so a `gh-<discussion>` title links nothing — that is expected.

### Authorship

Commits must be authored by the people who wrote them. Do not credit an AI
assistant as an author or co-author. No `Co-Authored-By:` line naming a model
or tool, and no "generated with" footer in the commit message or the pull
request description. Using an assistant while you work is fine, the person
opening the pull request is the author, and is responsible for understanding
and standing behind every line of it.

### Before you open it

- Branch from `dev`, and target `dev` unless you are fixing something on
  `stable`. See [docs/contribute.md](../docs/contribute.md).
- Keep a pull request to one issue. Several unrelated changes are harder to
  review and impossible to revert cleanly.
- Say how you tested it. If the change touches chrome JS or CSS, a mochitest
  under `src/zen/tests/` is the strongest thing you can add.

## Slash commands

Comment these on an issue or pull request and a bot acts on them.

| Command | Who can use it | What it does |
| --- | --- | --- |
| `/assign` | anyone | assigns you, so others know you are on it |
| `/assign @user` | anyone | assigns someone who is a member, a collaborator, or has commented before |
| `/unassign` | anyone | drops you |
| `/cc @user` | anyone | asks them for a review, pull requests only |
| `/needs info` | collaborators | waiting on the reporter; also `repro`, `logs`, `testing` |
| `/kind <value>` | collaborators | `regression`, `cleanup`, `refactor`, `docs`, `test` |
| `/area <value>` | collaborators | `build`, `ci`, `l10n`, `packaging`, `website` |
| `/priority <value>` | collaborators | `low`, `medium`, `high`, `critical`, one at a time |
| `/lifecycle <value>` | collaborators | `frozen`, `stale`, `rotten` |
| `/stage <value>`, `/status <value>` | collaborators | `alpha`/`beta`/`stable`, and `in-progress`/`in-review` |
| `/label <name>` | collaborators | adds one of the allowed flat labels |
| `/help`, `/good-first-issue` | collaborators | marks it as open for newcomers |
| `/milestone <title>` | collaborators | moves it to another component's milestone, matched exactly |
| `/retitle <new title>` | collaborators | renames it |
| `/close`, `/reopen` | collaborators, or the author | closes or reopens it |
| `/lock <reason>` | collaborators | locks the thread |
| `/lgtm`, `/approve` | members | records a review on a pull request |
| `/hold`, `/unhold` | collaborators | blocks or unblocks merging |
| `/retest`, `/test`, `/ok-to-test` | members | re-runs the checks on a pull request |

Every command has a `/remove-` form where removal makes sense, such as
`/remove-needs info` or `/remove-kind regression`. Commands are read from the
start of a line, and one comment may carry several.
