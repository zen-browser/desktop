<!--
   - This Source Code Form is subject to the terms of the Mozilla Public
   - License, v. 2.0. If a copy of the MPL was not distributed with this
   - file, You can obtain one at http://mozilla.org/MPL/2.0/.
   -->

# TypeScript

Zen's chrome code stays plain JavaScript. TypeScript is used only to check it:
no `.ts` files, no compile step, no emit. The point is autocompletion and
catching mistakes that eslint cannot see, such as calling a Gecko method that
does not exist or passing a number where an interface wants a string.

```
npm run typecheck
```

That runs `tsc -p tsconfig.json` and must pass. It is also a CI step, and needs
no engine: it runs straight after `npm ci`, before the Firefox download.

## How it is wired

| Piece | Where |
| --- | --- |
| Compiler options | [tsconfig.json](../../tsconfig.json) |
| Gecko type definitions | `src/zen/@types/`, vendored from the engine's `tools/@types` |
| Zen's own globals | `src/zen/@types/zen-globals.d.ts`, written by hand |
| Zen WebIDL types | `src/zen/@types/zen.d.ts`, generated |
| Refreshing the vendored types | `python3 scripts/update_ts_types.py` (needs the engine) |

Because those definitions are in the repo, the Gecko API, the DOM and the
chrome window globals all resolve without a Firefox checkout. `Services.prefs`,
`Ci`, `Cc`, `gBrowser` and Zen's `gZenWorkspaces` are all known names.

## Checking is opt-in, per file

`checkJs` is off, so a file is only checked when it says so on its first line:

```js
// @ts-check
```

This is deliberate. With checking forced on across `src/zen` there are
thousands of errors, nearly all of them missing JSDoc on existing code rather
than real defects, so turning it on everywhere would mean a gate that can never
be green. Instead the gate is green now and files join it one at a time.

Currently 4 of the 115 files `tsc` reads carry `// @ts-check`. To add another,
put the comment at the top, run `npm run typecheck`, and fix what it reports —
usually by adding JSDoc types rather than changing code.
[bestPractices.md](bestPractices.md) is the guide to writing those annotations
so TypeScript understands them.

`src/zen/vendor` and `src/zen/tests` are excluded, the first is
minified third-party code, the second is mochitests whose harness globals are
not typed.

## Reading the upstream documents

The two documents beside this one come from
[docs/code-quality/typescript](https://github.com/mozilla-firefox/firefox/tree/main/docs/code-quality/typescript)
in firefox-main and are reproduced under the MPL 2.0. They describe Firefox's
own setup, so a few commands and paths translate:

| They say | Here it is |
| --- | --- |
| `./mach lint -l typescript path` | `npm run typecheck` |
| `./mach ts update` | `python3 scripts/update_ts_types.py` |
| `tools/@types/...` | `src/zen/@types/...` |
| a per-directory `tsconfig.json` | one `tsconfig.json` at the repo root |
| `tools/lint/typescript.yml` lists enabled directories | a `// @ts-check` comment per file |

- [enabling.md](enabling.md) — turning checking on for new code, and what to do
  with the errors that appear.
- [bestPractices.md](bestPractices.md) — how to write JSDoc that TypeScript
  reads, and the Gecko-specific patterns.

Editor support needs no setup in VS Code, which reads `tsconfig.json` directly.

Firefox's docs also note that they do not intend to compile from TypeScript,
for the same reason it is worth repeating here: avoiding a build step keeps the
edit-and-reload cycle that chrome development depends on.
