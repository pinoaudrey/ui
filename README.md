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

3. Load Inter in the root layout with the `--font-inter` variable:

   ```tsx
   import { Inter } from "next/font/google"
   const inter = Inter({ variable: "--font-inter", subsets: ["latin"] })
   // <html className={inter.variable}>
   ```

4. Add components from ReUI and shadcn as usual (`shadcn add @reui/badge`, `shadcn add card`). They read the tokens.

## What the base sets

- Neutral zinc surfaces, light and dark (dark mode is the `.dark` class).
- The Inter font for body and headings.
- An 8px control radius (`--radius: 0.5rem`) and a 12px card and frame radius (`--radius-xl`).
- Soft `shadow-xs` and `shadow-sm`.
- The ReUI state tokens (`success`, `info`, `warning`, `invert`, `destructive-foreground`).
- One accent color. A palette changes only `primary`, `ring`, `chart-1`, and the sidebar accent.

All text pairs pass 4.5:1 contrast in both modes for every palette. `scripts/tokens.mjs` checks this on each run.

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

Lint skips `components/ui`, `components/reui`, and `hooks/use-mobile.ts`. The shadcn CLI writes those files and overwrites them on each `shadcn add`.
