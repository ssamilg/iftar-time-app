# How to use this agent harness

You are the boss. Agents do the coding. You approve twice: the plan, then the preview.

## What to do

1. Ask an agent for a **spec** (or pick one under `docs/specs/` with status `proposed`).
2. Review the spec PR. If the plan is right, **approve / merge the spec** (Approval 1).
3. Tell an agent to **implement that one spec** — one branch, one PR, linked to the spec.
4. Wait for **GitHub Actions** (`npm run check`) to go green.
5. Open the **Netlify Deploy Preview** on the PR. Click the paths listed in the PR template.
6. If the preview matches the acceptance criteria, **merge** (Approval 2). `master` auto-deploys to iftar.app.

## What not to do

- Do not ask agents to “just fix everything” without a numbered spec.
- Do not merge an implementation PR that has no linked approved spec.
- Do not skip the Deploy Preview — CI green ≠ UI correct.
- Do not paste production secrets into chat or into the repo.
- Do not approve analytics, paid APIs, or big refactors unless the spec says so.

## Handy commands (for agents / local)

```sh
npm install
npm run check
```
