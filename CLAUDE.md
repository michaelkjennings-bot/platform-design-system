# Platform Design System (PDS)

A proof of concept: one token source feeds Figma and React.

## Design to code
When asked to build UI from a Figma link in the PDS files:
1. Use the Figma MCP (`get_design_context`) on the node.
2. Map every `PDS …` component instance to its React component using **docs/figma-map.json** (component, prop and variant mapping). Each Figma component's description also has a "Code (React)" line.
3. Import components from `src/components`. Don't rebuild a component that exists, and don't copy Figma's generated markup for it.
4. Icons: `Icon/<name>` in Figma = `lucide-react`, PascalCase.
5. Styling: only `var(--pds-…)` tokens (Figma `role/primary` = `var(--pds-role-primary)`). No raw hex or spacing where a token exists.
6. Dark mode: `data-theme="dark"` on a wrapper. Don't write separate dark styles.

## Tokens
- Source of truth for code: `tokens/pds.tokens.json`, mirroring the **PDS Tokens** Figma library.
- After changing tokens: `npm run tokens` (regenerates `src/tokens.css`), then check the app.
- Sync from Figma: read the PDS Tokens variables via the Figma MCP, update the JSON (same names), then run `npm run tokens`. Keep names identical between Figma and JSON.

## Commands
- `npm run dev`: token build, then the Vite dev server
- `npm run build`: production build (must pass before committing)

## Why not Code Connect?
Figma Code Connect needs an Organization or Enterprise plan. On Pro, docs/figma-map.json plus the component descriptions give Claude Code the same mapping.

## Review mode (improvisation log)
- When you build a screen and PDS has no component, pattern or token for something, don't hide it. Log it in `review/findings/<screen>.json` (see `offer-activated.json`): kind (`invented`, `borrowed-token`, `duplicate`), what you did, why, tokens used, and a suggestion.
- Review mode (`src/review/`) reads that log. Tap the avatar or ask the sparkle assistant to "review prototype". Each decision (keep, propose, reject) is saved as a report in `review/reports/` by the dev server.
- Proposals stay "pending team review" until the team accepts or declines them in the report. Accepted ones become a rule here or a new component.
- `src/review/` is prototype tooling. Its sheet, switch, radio card, inline alert and toast are stand-ins for components PDS doesn't have in code yet.
