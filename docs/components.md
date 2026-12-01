# PDS components: React ↔ Figma

Every component lives in `src/components/<Name>/` and is exported from `src/components/index.js`.
Prop names mirror the Figma component properties so they line up for Code Connect.
All components also pass any extra props (`aria-*`, `onClick`, `className`, …) to their root element.

| React import | Props | Figma component |
| --- | --- | --- |
| `import { Button } from './components'` | `variant`, `disabled`, `startIcon`, `endIcon`, `children`, `type` | PDS Button |
| `import { IconButton } from './components'` | `icon`, `label`, `variant`, `shape`, `disabled` | PDS Icon Button |
| `import { TextField } from './components'` | `label`, `placeholder`, `helper`, `error`, `endIcon`, `disabled`, `value`, `onChange`, `id`, `type` | PDS Text Field |
| `import { Tag } from './components'` | `variant`, `startIcon`, `endIcon`, `children` | PDS Tag |
| `import { Container } from './components'` | `padding`, `shadow`, `as`, `children` | PDS Container |
| `import { Tabs, tabId } from './components'` | `tabs` (`[{ id, label, icon? }]`), `value`, `onChange`, `variant`, `fill`, `label`, `panelId`, `id` | PDS Tab Group (items: PDS Tab) |
| `import { Avatar } from './components'` | `size`, `initials`, `src`, `icon`, `alt` | PDS Avatar |

## Figma property → React prop

### PDS Button → `Button`
| Figma property | Figma values | React prop |
| --- | --- | --- |
| Variant | Solid / Outline / Ghost / Destructive Solid / Destructive Outline | `variant="solid" \| "outline" \| "ghost" \| "destructive-solid" \| "destructive-outline"` (default `solid`) |
| State = Disabled | boolean | `disabled` |
| State = Hover / Pressed / Focus | — | CSS `:hover`, `:active`, `:focus-visible` (not props) |
| Start icon / End icon (instance swap) | Lucide icon | `startIcon={<Icon />}`, `endIcon={<Icon />}` |
| Label (text) | string | `children` |

### PDS Icon Button → `IconButton`
| Figma property | Figma values | React prop |
| --- | --- | --- |
| Icon (instance swap) | Lucide icon | `icon={<Icon />}` |
| — (no visible text) | — | `label` → `aria-label` (required) |
| Variant | Ghost / Outline | `variant="ghost" \| "outline"` (default `ghost`) |
| Shape | Square / Round | `shape="square" \| "round"` (default `square`) |
| State = Disabled | boolean | `disabled` |

### PDS Text Field → `TextField`
| Figma property | Figma values | React prop |
| --- | --- | --- |
| Label (text) | string | `label` (rendered as `<label for>`) |
| Placeholder (text) | string | `placeholder` |
| Helper text | string | `helper` |
| State = Error + error message | string | `error` (sets `aria-invalid`, shows CircleAlert) |
| End icon (instance swap) | Lucide icon | `endIcon={<Icon />}` |
| State = Disabled | boolean | `disabled` |
| State = Focus | — | CSS `:focus-visible` |
| Value (text) | string | `value` + `onChange` |

### PDS Tag → `Tag`
| Figma property | Figma values | React prop |
| --- | --- | --- |
| Variant | Neutral / Positive / Negative / Warning / Informative / Accent | `variant="neutral" \| "positive" \| "negative" \| "warning" \| "informative" \| "accent"` (default `neutral`) |
| Start icon / End icon | Lucide icon | `startIcon`, `endIcon` |
| Label (text) | string | `children` |

### PDS Container → `Container`
| Figma property | Figma values | React prop |
| --- | --- | --- |
| Padding | None / Medium / Large | `padding="none" \| "medium" \| "large"` (default `large`) |
| Shadow | boolean | `shadow` (default `false`) |
| Content (slot) | — | `children` |

### PDS Tab Group / PDS Tab → `Tabs`
| Figma property | Figma values | React prop |
| --- | --- | --- |
| Variant | Bold / Neutral / Subtle | `variant="bold" \| "neutral" \| "subtle"` (default `bold`). `neutral` and `subtle` set `data-tabs-mode` to the matching Tabs collection mode; `bold` is the default. |
| Fill | boolean | `fill` |
| PDS Tab instances | one per tab | `tabs={[{ id, label, icon? }]}` |
| PDS Tab › Selected | boolean | derived: `value === tab.id` (sets `aria-selected`) |
| PDS Tab › Icon | Lucide icon | `tabs[n].icon` (component or element) |
| PDS Tab › Label | string | `tabs[n].label` |

### PDS Avatar → `Avatar`
| Figma property | Figma values | React prop |
| --- | --- | --- |
| Size | sm / md / lg / xl / xxl (24 / 32 / 40 / 56 / 80) | `size` (default `sm`) |
| Display = Initials | string | `initials` |
| Display = Image | image | `src` + `alt` |
| Display = Icon | Lucide User | `icon` (defaults to `<User />` when no `src` or `initials`) |

## Theming
- Dark mode: `data-theme="dark"` on any ancestor.
- Tabs modes (Bold / Neutral / Subtle): `data-tabs-mode="neutral"` or `"subtle"`, set for you by `variant`. These are styles, not themes.
- Type styles (body-sm, body-md, body-md-bold, body-lg-bold) live in `src/base.css` as `--type-*` variables and `.type-*` classes, because typography is not in `tokens/pds.tokens.json` yet.
