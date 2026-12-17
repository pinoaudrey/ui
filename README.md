# pino ui

The base design system for personal projects. It is a shadcn registry with the base tokens, four gray scales, and nine accents, plus a showcase page that shows them on real ReUI components.

## Use it in an app

1. Add the registry to the app's `components.json`:

   ```json
   "registries": {
     "@pino": "https://ui.audreyleepino.com/r/{name}.json",
     "@reui": "https://reui.io/r/{style}/{name}.json"
   }
   ```

2. Install the base tokens. Add a gray scale and an accent only when you want to change the defaults (Zinc grays and the Blue accent).

   ```bash
   pnpm dlx shadcn@latest add @pino/base @pino/gray-slate @pino/accent-violet
   ```

   - Grays: `gray-zinc` (default), `gray-neutral`, `gray-slate`, `gray-gray`. They are the Tailwind scales of the same names.
   - Accents: `accent-blue` (default), `accent-sky`, `accent-violet`, `accent-pink`, `accent-forest` (Tailwind green), `accent-coffee`, `accent-orange`, `accent-yellow`, `accent-ink`.
   - Coffee is a custom brown ramp. Orange and Yellow are the Material Design orange and yellow ramps. Ink has no color: the primary button is the near-black text color in light mode and near-white in dark mode.
   - A gray and an accent are separate choices. Every accent passes contrast on every gray.

3. Load Inter. In Next, use `next/font` with the `--font-inter` variable:

   ```tsx
   import { Inter } from "next/font/google"
   const inter = Inter({ variable: "--font-inter", subsets: ["latin"] })
   // <html className={inter.variable}>
   ```

   In another framework, load the Inter font any way you like (for example `@fontsource-variable/inter`). The tokens use `var(--font-inter, "Inter")`, so the family name works with no variable. With no Inter at all, text falls back to the system sans font.

4. Add components from ReUI and shadcn as usual (`shadcn add @reui/badge`, `shadcn add card`). They read the tokens.

## What the base sets

- Surfaces, text, and borders from one Tailwind gray scale, light and dark (dark mode is the `.dark` class).
- The Inter font for body and headings.
- An 8px control radius (`--radius: 0.5rem`) and a 12px card and frame radius (`--radius-xl`).
- Soft `shadow-xs` and `shadow-sm`.
- Status colors that do not change with the accent: danger is red, warning is amber, success is green, and info is sky.
- One accent color. An accent changes only `primary`, `ring`, `chart-1`, and the sidebar accent.

## Button shades

`scripts/tokens.mjs` picks the button shade of each accent. In light mode it tries the 600 stop with white text, then 700, then 800. In dark mode it tries 400 with dark text, then 300. It takes the first stop where every checked pair passes 4.5:1 on all four grays. The button hover (`bg-primary/80`) is one of the pairs, so some accents need a darker stop than the resting button alone would need. Run `pnpm tokens` to see the stop it picks for each accent.

When no stop passes with white text, the picker tries the 500, 600, and 400 stops with dark text (the near-black of the gray). Orange and Yellow take this path. Such an accent is too light to read as text on a light surface, so in light mode the check skips three pairs: `text-primary` on the page and on a card, and the `primary-light` badge. With Orange or Yellow, do not use `text-primary`, the `link` button, or the `primary-light` badge for text in light mode. Use a state badge or `outline` instead.

The checked pairs are body and muted text on each surface, primary and destructive buttons at rest and on hover, the sidebar, and the light and outline badges. The check does not cover the solid ReUI state badges (`success`, `warning` with white text). They fail 4.5:1, so use the `-light` badge variants for states, as the ReUI rules say.

## Change the tokens

1. Edit `registry/tokens.mjs`. It is the one source.
2. Run `pnpm tokens`. It checks contrast, picks the button shades, and writes `registry.json`, `registry/base/globals.css`, `app/palettes.css`, and `lib/palettes.ts`.
3. Run `pnpm build`. It fails when a generated file is stale, then builds `public/r/*.json` and the showcase.

Do not edit the generated files by hand.

## Local development

```bash
corepack pnpm install
corepack pnpm dev
```

The showcase is at `http://localhost:3000`, and the registry items are at `http://localhost:3000/r/<name>.json`.

## Checks

```bash
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm build
```

In `components/ui`, `components/reui`, and `hooks/use-mobile.ts`, lint turns off two React Compiler rules (`react-hooks/refs`, `react-hooks/set-state-in-effect`). The shadcn CLI writes those files, the upstream code breaks those rules, and each `shadcn add` overwrites a local fix. Every other rule stays on.
