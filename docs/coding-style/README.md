<!--
   - This Source Code Form is subject to the terms of the Mozilla Public
   - License, v. 2.0. If a copy of the MPL was not distributed with this
   - file, You can obtain one at http://mozilla.org/MPL/2.0/.
   -->

# Coding style

Zen follows Firefox's coding style, because almost everything here is either
patched into the Firefox tree or loaded into its chrome. These documents come
from `docs/code-quality/coding-style` in mozilla-central and are reproduced
under the MPL 2.0, with their Sphinx directives and cross-references rewritten
so they read on GitHub.

Most of this is enforced for you. `npm run lint` runs `./mach lint zen`, which
applies eslint, stylelint and prettier to everything under `src/zen`, so the
rules worth reading here are the ones a linter cannot check.

## The documents

| Document | Applies to |
| --- | --- |
| [General](coding_style_general.md) | all code |
| [JavaScript](coding_style_js.md) | `src/zen/**/*.mjs`, `*.sys.mjs`, chrome scripts |
| [CSS](css_guidelines.md) | `src/zen/**/*.css` |
| [Film strip animations](css_guidelines/film_strip_animations.md) | frame-by-frame icon animations |
| [SVG](svg_guidelines.md) | icons under `src/browser/themes` |
| [Right-to-left](rtl_guidelines.md) | any UI with a direction |
| [C++](coding_style_cpp.md) | `src/zen/toolkit` and the patched C++ |
| [clang-format](format_cpp_code_with_clang-format.md) | formatting that C++ |
| [Using C++ in Firefox code](using_cxx_in_firefox_code.md) | which language features are available |
| [Python](coding_style_python.md) | `scripts/*.py` |
| [Java](coding_style_java.md) | nothing here. Firefox for Android only |

Type checking has its own section: see [docs/typescript](../typescript/README.md).

## Where these differ from Zen

Two Zen-specific rules are not in these documents:

- Comments are kept to a strict minimum: name things so the code explains
  itself, and comment only what the code cannot show, such as an external
  constraint or a workaround for someone else's bug.
- CSS values come from design tokens rather than literals. See
  [style-tokens.md](../style-tokens.md); `use-design-tokens` enforces it.

Anything these documents say about filing bugs, Phabricator, or Mozilla's
Matrix rooms applies to Firefox rather than to Zen. For Zen, see
[CONTRIBUTING.md](../../CONTRIBUTING.md).
