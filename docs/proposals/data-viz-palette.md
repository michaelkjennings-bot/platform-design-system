# Proposal: data-viz palette tokens

Status: proposed, 13 Dec 2026. Found while designing the lead view's Team progress chart.

## The gap
PDS has no tokens for chart series. The lead view chart needed three line colours, so the designer picked raw hex values. The first picks were fresh but failed contrast on white:

| Series | First pick | Contrast on white | Result |
|---|---|---|---|
| Adoption | #62D84E | 1.8:1 | Fails |
| Speed | #24C2CE | 2.2:1 | Fails |
| Quality | #304499 | 8.7:1 | Passes |

WCAG 2.2 (1.4.11, non-text contrast) asks for 3:1 for the lines and marks in a chart.

A darker green (#2E9E3A, 3.5:1) passed contrast but read as the positive-change green on the KPI pills, so Adoption moved to violet (#5274FF). Series colours should never reuse a status hue.

## Proposed tokens
Semantic series tokens, each pointing at a palette colour that passes 3:1 on `bg/primary` and `container/bg`.

| Token | Value (light) | Contrast on white | Use |
|---|---|---|---|
| `dataviz/series-1` | #5274FF | 4.0:1 | First series (Adoption) |
| `dataviz/series-2` | #0E8C99 | 4.0:1 | Second series (Speed) |
| `dataviz/series-3` | #304499 | 8.7:1 | Third series (Quality) |
| `dataviz/area-opacity` | 0.16 | n/a | Fill under a sparkline or area line |
| `dataviz/grid` | `border/decorative` | n/a | Gridlines |
| `dataviz/goal` | `text/tertiary` | n/a | Dashed goal or target line |

Dark mode needs its own values for each series, checked against the dark container background.

## Rules that come with it
- Never rely on colour alone. Every chart has a legend with values, and lines end in a labelled point or a tooltip.
- Use the series tokens in order. Don't pick colours per chart.
- Status colours (`status/success`, `status/error`) are for meaning (up, down, good, bad), not for series. Keep series hues clearly away from them.

## Still missing after this
Line chart, sparkline and stat tile components. Today they're built by hand on each screen.
