---
description: 'Execute git commit with specification-compliant commit message'
allowed-tools: ['bash', 'computer']
---

# Commit with Specification Compliance

!git status --porcelain

!git diff --cached --name-only

Help me comply with the following commit specification requirements and execute the commit:

## Commit Specification Requirements

- Type must be one of the following (must be capitalized): Build, Chore, CI, Deprecate, Docs, Feat, Fix, Perf, Refactor, Release, Test, Revert, Style
- Scope must be one of the following: API, Config, Framework, Function, Git, Infra, Lang, Module, Project, Theme, Vendor, Views
- Subject must use Sentence-case format (first letter capitalized, rest lowercase)
- Header total length must not exceed 72 characters
- Each line in Body must start with a number, format "1. xxxx.", each line not exceeding 100 characters
- Body list items should not have empty lines between them, items should be consecutive
- Body's first line needs an empty line before it (separated from header)
- If there are package.json changes, footer needs to include: "Note: 1. Please run \"pnpm install\" to apply this commit."
- If there are migration changes, footer needs to include corresponding explanation
- Footer needs an empty line before it (separated from body)

## Correct commit message example

Feat(Module): Added new authentication features

Added OAuth2 integration for social login.
Implemented two-factor authentication.
Added JWT token management with refresh capabilities.
Enhanced security with rate limiting on login attempts.

Note:

Please run "pnpm install" to apply this commit.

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

作者禁止說是 claude code
