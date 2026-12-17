# pino ui

The base design system for personal projects. It is a shadcn registry with the base tokens and five palettes, plus a showcase page that shows them on real ReUI components.

## Use it in an app

1. Add the registry to the app's `components.json`:

   ```json
   "registries": {
     "@pino": "https://ui.audreyleepino.com/r/{name}.json",
     "@reui": "https://reui.io/r/{style}/{name}.json"
   }
   ```

2. Install the base tokens and, if you want one, a palette. The base ships Slate/Indigo.

   ```bash
   pnpm dlx shadcn@latest add @pino/base @pino/palette-ocean
   ```

   Palettes: `palette-indigo`, `palette-forest`, `palette-ember`, `palette-ocean`, `palette-plum`.

3. Load Inter. In Next, use `next/font` with the `--font-inter` variable:

   ```tsx
   import { Inter } from "next/font/google"
   const inter = Inter({ variable: "--font-inter", subsets: ["latin"] })
   // <html className={inter.variable}>
   ```

   In another framework, load the Inter font any way you like (for example `@fontsource-variable/inter`). The tokens use `var(--font-inter, "Inter")`, so the family name works with no variable. With no Inter at all, text falls back to the system sans font.

4. Add components from ReUI and shadcn as usual (`shadcn add @reui/badge`, `shadcn add card`). They read the tokens.

## What the base sets

- Neutral zinc surfaces, light and dark (dark mode is the `.dark` class).
- The Inter font for body and headings.
- An 8px control radius (`--radius: 0.5rem`) and a 12px card and frame radius (`--radius-xl`).
- Soft `shadow-xs` and `shadow-sm`.
- The ReUI state tokens (`success`, `info`, `warning`, `invert`, `destructive-foreground`).
- One accent color. A palette changes only `primary`, `ring`, `chart-1`, and the sidebar accent.

`scripts/tokens.mjs` checks 290 text pairs at 4.5:1, in both modes, for every palette. The pairs cover body and muted text on each surface, primary and destructive buttons at rest and on hover, the sidebar, and the light and outline badges. The check does not cover the solid ReUI state badges (`success`, `warning` with white text). They fail 4.5:1, so use the `-light` badge variants for states, as the ReUI rules say.

## Change the tokens

1. Edit `registry/tokens.mjs`. It is the one source.
2. Run `pnpm tokens`. It checks contrast and writes `registry.json`, `registry/base/globals.css`, `app/palettes.css`, and `lib/palettes.ts`.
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
