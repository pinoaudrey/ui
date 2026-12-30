# next-starter

A Next app on the pino design system: Next 16, React 19, TypeScript strict, Tailwind v4, and the `@pino` registry. It comes with the base tokens, Zinc grays, the Blue accent, the pino Button, Input, and Empty, and the five layout blocks. A new app needs no registry fetch.

Run the shadcn commands below with plain `pnpm`, not `corepack pnpm`. The shadcn CLI runs `pnpm add` itself, and under corepack that nested `pnpm` cannot switch to the version that `package.json` pins. Plain `pnpm` needs a global pnpm. With corepack only, run `corepack enable pnpm` once.

## Create an app

```bash
corepack pnpm dlx degit@3.10.1 pinoaudrey/ui/templates/next-starter my-app
```

```bash
cd my-app && git init -q && git add -A && git commit -qm "Start from next-starter"
```

```bash
corepack pnpm install && corepack pnpm dev
```

Open `http://localhost:3000`. The example page is `app/page.tsx`. Light and dark mode follow the system setting.

## Change the accent

```bash
pnpm exec shadcn add @pino/accent-violet --overwrite -y
```

Accents: `blue`, `sky`, `violet`, `pink`, `forest`, `coffee`, `orange`, `yellow`, `red`, `ink`. The [registry README](https://github.com/pinoaudrey/ui#use-it-in-an-app) says what each one does.

## Change the gray

```bash
pnpm exec shadcn add @pino/gray-slate --overwrite -y
```

Grays: `zinc`, `neutral`, `slate`, `gray`.

## Add a block or a component

```bash
pnpm exec shadcn add @reui/alert -y
```

Then run the check:

```bash
corepack pnpm check
```

Look for two problems:

1. **An import of the npm `cn` package.** Lint fails with "Import cn from @/lib/utils". Change each `from "cn"` import to `from "@/lib/utils"`. If `lib/utils.ts` now holds `export { cn } from "cn"`, write it back as:

   ```ts
   import { clsx, type ClassValue } from "clsx"
   import { twMerge } from "tailwind-merge"

   export function cn(...inputs: ClassValue[]) {
     return twMerge(clsx(inputs))
   }
   ```

   Then run `corepack pnpm remove cn`.
2. **A component file that the CLI did not write.** `-y` does not answer the question "The file card.tsx already exists. Would you like to overwrite?". With no terminal (an agent or a script), the CLI stops there and exits 0. It writes no more files and no CSS variables. A run that finishes prints how many files it created, updated, or skipped. If there is no such count, commit your work and run the same command with `--overwrite`:

   ```bash
   pnpm exec shadcn add @reui/alert --overwrite -y
   ```

   This can put back the shadcn copy of a pino control. So install the controls again after it, and read `git diff` for your own edits. Name each pino control that the app has:

   ```bash
   pnpm exec shadcn add @pino/button @pino/input @pino/empty --overwrite -y
   ```

Do not name a token item (`@pino/base`, a gray, or an accent) and a `@reui` item in one command, with or without `--overwrite`. The ReUI colors then replace the pino status colors. A token item and a `@pino` block in one command are safe.

## Bump the registry pin

`components.json` pins `@pino` to one commit of `pinoaudrey/ui`, and `@reui` to one commit of `keenthemes/reui`. The pins hold the item files of those two registries. They do not hold the shadcn items that an item pulls in (such as `sidebar` or `card`), or npm package versions. To move `@pino` to a newer commit:

1. Get the new commit SHA:

   ```bash
   git ls-remote https://github.com/pinoaudrey/ui main
   ```

2. Replace the SHA in the `@pino` URL in `components.json`.
3. Install the tokens, the controls, and the blocks again from the new commit. Put your own gray and accent in place of `gray-zinc` and `accent-blue`:

   ```bash
   pnpm exec shadcn add @pino/base @pino/gray-zinc @pino/accent-blue @pino/button @pino/input @pino/empty @pino/app-shell @pino/page-header @pino/stat-card @pino/empty-state @pino/error-state --overwrite -y
   ```

4. If the app took an accent before the pin `cdcb1eb`, `app/globals.css` can have lines such as `--primary-foreground: var(--primary-foreground)` in `@theme inline`. Delete them once.
5. Run `corepack pnpm check`, and fix the `cn` imports as in "Add a block or a component". In `components/ui/tooltip.tsx`, change `rounded-[2px]` back to `rounded-xs`.

## Check

```bash
corepack pnpm check
```

It runs lint, the tests, and the production build, and stops at the first failure. The production build does the typecheck of every file, so do not set `typescript.ignoreBuildErrors`. For the typecheck alone, run `corepack pnpm typecheck`. It needs no CI.

## What the template sets

- `lib/utils.ts` holds `cn` (clsx and tailwind-merge). Lint stops an import of the npm `cn` package.
- `app/globals.css` puts back list markers and link underlines for a plain `ul`, `ol`, or `a` with no class. A styled component keeps the Tailwind reset.
- `app/layout.tsx` loads Inter and sets the `.dark` class from the system setting before the first paint. A strict Content Security Policy must allow that script by its hash.
- `next.config.ts` sends `nosniff`, `DENY` framing, and a strict referrer policy on every response, and drops the `X-Powered-By` header.
- `app/icon.svg` is a placeholder favicon. Replace it.
- `lib/no-hints.test.ts` scans `app`, `components`, and `lib`. It fails on a card, empty, or sheet description. It fails on a `subtitle` or `hint` prop, and on an id that ends in `-hint` or `-description`. It also fails on an emoji. It fails on a colored edge or thin bar beside an item (`border-l`, `border-s`, an inset side shadow, or a colored `w-px` to `w-1.5` bar). It reads only `.ts` and `.tsx` files, so keep edges out of CSS by hand. It skips `components/ui`, `components/reui`, and the problem text in `components/error-state.tsx`. Each failure names the file, the line, and the match.
- Lint turns off two React Compiler rules in `components/ui`, `components/reui`, and `hooks/use-mobile.ts`, because each `shadcn add` writes those files again.
