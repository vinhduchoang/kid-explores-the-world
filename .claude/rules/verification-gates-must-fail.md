---
title: Verification Commands Must Be Able to Fail
impact: HIGH
---

# Verification Commands Must Be Able to Fail

A lint/check script configured in a project manifest is trusted as a quality gate (and later folded into CI), so it must exit non-zero on violations. A bare linter invocation with no config and no deny flags reports findings as warnings and always exits 0 — the gate passes trivially and catches nothing.

## Incorrect

Bare linter with default (thin) rules and warning-only reporting; the command can never fail, so "lint green" is always true even with violations in the tree:

```json
// package.json
"scripts": { "lint": "oxlint" }
```

## Correct

Deny warnings (or cap them at zero) so any diagnostic fails the command, and enable the rule categories the project actually enforces:

```json
// package.json
"scripts": { "lint": "oxlint --deny-warnings" }
```

Before claiming a named verification command passes, prove it can fail: plant a known violation (e.g. a `debugger` statement or an unused variable), run the command, and observe a non-zero exit — then revert.