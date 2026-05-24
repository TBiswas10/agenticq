# Quantra Design System

## Brand

Dark, technical, calm. A quant workspace that feels like a cockpit, not a dashboard. Trust through precision — every pixel either serves the user's analysis or gets cut.

One voice: the tool doesn't cheerlead, doesn't apologize, doesn't explain unless asked. Utility language everywhere. Orientation, status, action.

## Color System

Tokens live in `src/app/globals.css` under `@theme`. Every color is a CSS variable — never hardcode hex values in components.

### Surface Hierarchy (dark theme, `#0A0A0C` base)

```
  bg-background-dark:   #060608  — page chrome, navs, fixed backgrounds
  bg-surface:           #0B0B0E  — secondary panels, scrollable areas
  bg-surface-container: #1f1f21  — interactive component background
  bg-surface-container-high: #2a2a2c — hovered/raised surfaces
  bg-surface-container-lowest: #0e0e0e — deepest surface, charts, code
```

### Semantics

```
  text-primary:         #ffffff  — primary body and headings
  text-on-surface-variant: #c4c7c8 — secondary text, metadata, placeholders
  text-muted:           #8E8E93  — tertiary/disabled text
  accent:               #00F0FF  — interactive highlights, focus rings, running state
  profit (green):       #00E676  — positive PnL, bullish signals, gains
  loss (red):           #FF3366  — negative PnL, bearish signals, drawdowns
  warning (yellow):     #EAB308  — neutral signals, caution states
  electric-blue:        #3B82F6  — alternative accent for interactive elements
  border-color:         rgba(255,255,255,0.04) — the quietest structural line
  glass:                rgba(255,255,255,0.03) — minimal surface tint
```

Use `text-{token}` for text, `bg-{token}` for backgrounds, `border-{token}` for borders.

## Typography

### Font Stack

```
  --font-sans:  Geist       — headlines, body (primary brand font)
  --font-body:  Inter       — UI labels, secondary text
  --font-mono:  JetBrains Mono  — code, metrics, data tables
```

Geist is the voice. Inter is the utility layer. JetBrains Mono brings precision to numbers.

### Type Scale

Token names encode their intended role, not abstract sizes:

```
  headline-xl:  48px / 1.1 / -0.04em / 600  — page titles (landing, hero sections)
  headline-lg:  32px / 1.2 / -0.03em / 600   — section headings
  headline-lg-mobile: 24px / 1.2 / -0.02em   — section headings on small screens
  body-md:      16px / 1.6 / -0.01em / 400   — body copy, paragraph text
  body-sm:      14px / 1.5 / 0 / 400         — secondary text, cards, descriptions
  label-caps:   12px / 1 / 0.05em / 500      — labels, badges, meta, table headers
  code:         13px / 1.6 / 400             — monospace data rendering
```

Use Tailwind classes: `font-headline-xl text-headline-xl`, `font-code text-code`, etc.

## Spacing

```
  xs:   4px  — unit gaps between inline elements
  sm:   8px  — tight element pairs (label + input)
  md:   16px — standard gap between related elements
  lg:   24px — section padding, card padding
  xl:   40px — major section gaps
  xxl:  80px — page section separators
  gutter: 24px — fixed grid gap
  margin-safe: 32px — page edge padding
```

The `p-md` for card padding, `p-lg` for section padding, `gap-md` for related items convention is consistent.

## Component Patterns

### Glass Panel

The core surface treatment. Low-opacity white with a blur, border, and hover lift.

Classes: `glass-panel-dashboard` (app interiors), `glass-panel-home` (marketing)

```
  Default:  bg rgba(255,255,255,0.03) border rgba(255,255,255,0.08) blur(12px)
  Hover:    bg rgba(255,255,255,0.05) border rgba(255,255,255,0.15)
            optional: scale(1.02) translateY(-4px) for card hover
```

### Cards

Usage rules:
- Cards only when the card IS the interaction (clickable strategy, signal, resource).
- Never use cards as decorative containers. Use glass panels instead.
- Border-radius: 16px for hero/feature cards, 12px for details, 8px for inline.
- Cards earn their existence — no decorative card grids.

Card structure:
```
  <article class="glass-panel-dashboard rounded-[16px] p-lg flex flex-col ...">
    <!-- header: badge/tag + title + status -->
    <!-- body: metric, chart, or description -->
    <!-- footer: actions, metadata, timestamps -->
  </article>
```

### Buttons

Primary: `bg-primary text-black rounded-full font-label-caps px-lg py-sm hover:bg-white/90 active:scale-95`
Secondary: `bg-surface border border-border-color rounded-full px-lg py-sm hover:border-white/20`
Ghost: `text-on-surface-variant hover:text-primary px-md py-sm rounded-full hover:bg-white/[0.04]`
Danger: `bg-[#EF4444] text-white rounded-full px-md py-sm font-label-caps`

All buttons use `active:scale-95` for press feedback. Transitions: `transition-all duration-200`.

### Inputs & Forms

Standard input: `bg-background-dark border border-border-color rounded-lg px-3 py-2 text-[13px] font-mono text-primary focus:outline-none focus:border-accent`

Glass input (Bridge): `glass-input` class — transparent with bottom-border only, focus shifts to electric-blue.

Labels: `font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider block mb-1.5`

Focus style: `electric-focus` class — cyan glow on group focus-within.

### Navigation

Top nav: Fixed, `bg-[rgba(13,13,17,0.7)] backdrop-blur-xl border border-white/10 rounded-full mx-auto w-fit max-w-[calc(100%-40px)]` — pill-shaped, centered.

Side nav (Dashboard): Fixed left, full viewport height, `bg-surface-container-lowest border-r border-white/5` with icon+text link items.

Bottom nav (mobile): `bg-background/90 backdrop-blur-xl` with icon+label tab items.

Active nav item: `bg-secondary-container text-on-secondary-container rounded-lg`
Inactive nav item: `text-on-surface-variant hover:text-primary hover:bg-surface-variant/20`

### Toggle / Tab Bar

Used in Dashboard and Bridge for mode switching.
Active: `text-primary border-b-2 border-primary`
Inactive: `text-on-surface-variant`
Transition: `transition-all duration-200 font-medium`

## Interaction States

Every interactive element must specify all four states:

```
  Resting   — default appearance
  Hover     — cursor changes, micro-lift (scale, border-color, bg-opacity)
  Active    — press feedback (active:scale-95 for buttons)
  Disabled  — opacity-40, no pointer events
```

Data-fetching components use this pattern:
```
  Loading: spinning ring (w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin)
  Empty:   EmptyState component (icon + title + description + optional action)
  Error:   red panel (bg-red-900/20 border border-red-500/30 rounded-lg text-red-400)
  Success: inline check icon + green text
```

## Animation

### Durations and curves

All motions use `cubic-bezier(0.16, 1, 0.3, 1)` — the "ease-out-expo" deceleration curve. Fast finish, slow exit.

### Keyframe patterns (all in globals.css)

- `slideDown` — nav reveals, 0.8s
- `fadeInUp` — staggered section entries, 0.8s with 100ms delay steps
- `pulse-dot` — status indicator, 2s infinite
- `reveal-on-scroll` — intersection observer, 0.8s

### Micro-interactions

- Button press: `active:scale-95` (50ms feel)
- Card hover: `scale(1.02) translateY(-4px)` with shadow, 0.4s
- Input focus: `electric-focus` class, cyan border + glow, 0.3s
- Grid background parallax: JS-driven x/y transform on mousemove, 0.1s

### Rules

- 2-3 intentional motions per page, not everything animating.
- Motion must serve hierarchy (draw attention, indicate state change).
- No decorative-only animation. If it moves, it means something.
- Respect `prefers-reduced-motion`. All animations are non-essential.

## Iconography

Material Symbols Outlined (variable weight, 100-700). Always use FILL 0 (outlined) by default — FILL 1 only for active nav items. Sizes: 14px inline, 16px icon buttons, 18px small nav, 20px standard, 24px feature icons, 36-48px large/hero.

## Grid

- Standard section max-width: `max-w-7xl` (1280px)
- Content (Support): `max-w-4xl`
- Grid gap: `gap-gutter` (24px)
- Card columns: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`
- Page X padding: `px-margin-safe` (32px) on landing, `px-lg` (24px) on app pages

The app shell uses a fixed top nav + optional sidebar + scrollable main area. No scroll on the outer viewport — overflow is contained to the main content area.
