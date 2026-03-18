---
description: 'Execute git commit with specification-compliant commit message'
allowed-tools: ['bash', 'computer']
---

# Commit with Specification Compliance

!git status --porcelain

!git diff --cached --name-only

Help me comply with the following commit specification requirements and execute the commit:

## Commit Specification Requirements

### Header (required)

- Format: `<Type>(<Scope>): <Subject>` or `<Type>(<Scope>)!: <Subject>` (for breaking changes)
- Header total length must not exceed 72 characters
- Use half-width symbols in Header
- **Type** (capitalized, required): Build, Chore, CI, Deprecate, Docs, Feat, Fix, Perf, Refactor, Release, Test, Revert, Style
- **Scope** (capitalized, required): API, Config, Framework, Function, Git, Infra, Lang, Module, Project, Theme, Vendor, Views
- **Subject**: Use imperative mood (present simple tense), no subject pronoun, no ending punctuation
  - Preferred verbs: Add, Consolidate, Fix, Improve, Remove, Rename, Replace, Simplify, Standardize, Update, Upgrade
  - Patterns: "Add ... to ...", "Fix ... in ...", "Remove ... from ...", "Rename ... to ...", "Replace ... with ...", "Upgrade ... to ..."

### Body (optional)

- Must have a blank line before and after Body
- Use numbered list format: "1. Description." — each line starts with an arabic number, ends with "."
- Each line's first letter must be capitalized
- Lines must be consecutive (no blank lines between items)
- Additional verbs beyond Subject: Disable, Drop, Enable, Include, Move, Reset
- Order by importance first; if equal, alphabetically by first letter
- Each line must not exceed 100 characters

### Footer (optional)

- Must have a blank line before Footer (separated from Body)
- Footer keywords (if multiple exist, must follow this order):
  1. `BREAKING CHANGE:` — Must also add `!` after `<Type>(<Scope>)` in Header. Must have TWO blank lines from Body (one extra blank line above)
  2. `Note:` — Reminders (e.g., "Please run \"pnpm install\" to apply this commit.")
  3. `Reference:` — Links to docs, issue keys, etc.
- Content lines under each keyword use same numbered list format as Body: "1. Description."
- Each line must not exceed 100 characters

### Special Rules

- If there are package.json changes, Footer must include: `Note:` with `1. Please run "pnpm install" to apply this commit.`
- If there are migration changes, Footer must include corresponding explanation
- Do not use emoji or emoticons

## Correct commit message examples

```
Feat(Vendor): Add fontawesome pro 6.1.1

1. Line one.
2. Line two.

Note:
1. Please run "pnpm install" to apply this commit.
```

```
Feat(Framework)!: Upgrade React to 18.0.0

1. Line one.
2. Line two.


BREAKING CHANGE:
1. Something.

Reference:
1. example.com/tutorial.
```

```
Fix(Module): Fix checkout module

1. Fix getCoupon function.
2. Update getAddress function.

Reference:
1. SCCW-32.
```

## Execution Steps

1. Confirm the list of changed files
2. Determine appropriate commit type and scope
3. Generate commit message compliant with specifications
4. Execute git commit with the generated message

**Requirements:**

- Commit message in English
- Provide the message in markdown format that's easy to copy
- If there are double quotes, escape them with backslash (\)
- Do NOT include any attribution lines like "Generated with Claude Code" or "Co-Authored-By"
- Do NOT include any metadata or extra descriptive text after the commit message
- Generate ONLY the clean commit message that follows the specification
