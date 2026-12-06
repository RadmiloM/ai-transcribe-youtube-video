# Domain Docs

How engineering skills should consume this repository's domain documentation.

## Before exploring, read these

- `GLOSSARY.md` at the repo root, if it exists
- `docs/adr/` decisions that touch the area about to be worked on

If these files do not exist, proceed silently. Do not suggest creating them unless domain modeling or architectural work actually resolves a terminology or decision gap.

## File structure

This is a single-context repository:

```text
/
|-- GLOSSARY.md
|-- docs/
|   `-- adr/
`-- src/
```

## Use the glossary's vocabulary

When issue titles, refactoring proposals, hypotheses, or test names mention a domain concept, use the term defined in `GLOSSARY.md`. Do not substitute a synonym that the glossary explicitly avoids.

If a needed concept is missing, reconsider whether the project already has language for it. Record a real terminology gap for domain modeling rather than inventing project vocabulary silently.

## Flag ADR conflicts

If a proposed change contradicts an ADR, surface the conflict explicitly instead of silently overriding the recorded decision.
