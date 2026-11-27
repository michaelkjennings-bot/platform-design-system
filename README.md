# Platform Design System (PDS)

Proof of concept: one token source feeds both Figma and code.

- `tokens/pds.tokens.json` is the source of truth. It mirrors the **PDS Tokens** Figma library (https://www.figma.com/design/EEFDChQ2Ds1uovYr5HzYNn).
- `npm run tokens` generates `src/tokens.css`. Aliases stay as `var()` references, so light/dark theming cascades.
- CSS variable names match the Figma variables' code syntax: Figma `role/primary` = `var(--pds-role-primary)`.
- Dark mode: set `data-theme="dark"` on any element.

## Run
npm install
npm run dev
