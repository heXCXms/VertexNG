# Agent Guidance

This repo uses three local guidance layers:

- `AGENTS.md`: root Codex entrypoint and skill router.
- `.codex/skills/angular-signal-form-design-system`: Codex entry point and project contract.
- `.agents`: portable task workflows adapted from `alex-frontend/.agents`.

## Included from alex-frontend

- base Codex operating mode
- design matching
- styling and token rules
- UI component selection
- plan-first workflow
- anti-pattern catalog
- self-review
- self-learning queue and scripts
- root `AGENTS.md` router pattern

## Excluded from alex-frontend

Do not copy Jira, Nx library, domain-service, permission, i18n, notification, or application-specific skills unless this project gains those systems. They reference an architecture that does not exist in this Angular CLI + Material workbench.

## Validation

- `npm run agent:check-skills`
- `npm run agent:learn -- list-areas`
