# Styling

Use Tailwind CSS v4 utility classes for all styling. Use design tokens from `globals.css` (e.g. `text-foreground`, `bg-background`, `text-muted-foreground`) rather than hardcoded colors. Use the `cn()` helper from `~/lib/utils` to merge conditional class names.

## Design system

Tokens are declared as raw custom properties on `:root` / `.dark` and mapped into Tailwind through `@theme inline` with `var()`. Declaring a value directly inside `@theme inline` bakes it into the utilities and silently breaks theming — always go through the `:root` / `.dark` pair.

**Surfaces**, quietest to strongest: `background` (warm near-white canvas) → `sand` (a soft warm panel) → `peach` (the tinted panel for statement sections, with `peach-foreground` / `peach-muted` / `peach-border` for content inside it). `card` is plain white, for anything raised above a tinted panel.

`primary` is a warm orange and is reserved for calls to action and small accents — never for large fills. `teal` / `amber` are legacy aliases of the muted `pine` / `ochre` hues, kept for the badges in the routines list and the setup form.

`--border` is the quiet editorial hairline. Form controls use `--input`, which is deliberately darker so control boundaries clear 3:1 against the canvas (WCAG 1.4.11).

## Theme

The app is pinned to light (`forcedTheme="light"` in `theme-provider.tsx`). The `.dark` token block is kept correct and unused, so re-enabling system themes is a one-line change.

`@custom-variant dark` binds the `dark:` variant to the `.dark` class. Without it Tailwind's `dark:` follows `prefers-color-scheme` while the palette follows the class, and the two disagree for anyone whose OS is in dark mode.

## Typography

Three families, wired up in `layout.tsx` via `next/font`:

- `.display` — Instrument Serif, for editorial headlines. Single weight; the italic is the expressive variant, not a bolder cut. Reach for size, italics, and line breaks rather than weight.
- `font-sans` (default) — Inter, for body copy and UI.
- `.eyebrow` — JetBrains Mono, uppercase and tracked out, for section indices, labels, and numeric chrome.

Only `/0`–`/100` in steps Tailwind actually generates work as opacity modifiers (`bg-primary/90`, not `/92`) — an unsupported step silently renders transparent.

## Copy

Keep landing copy short and plain: one idea per sentence, no jargon, no sentence that restates the label above it. Section paragraphs should be a line or two, not a paragraph.
