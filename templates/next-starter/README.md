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

Accents: `blue`, `sky`, `violet`, `pink`, `forest`, `coffee`, `orange`, `yellow`, `red`, `ink`. The [registry README](https://github.com/pinoaudrey/ui#use-it-in-an-app) says what each one does. Some accents write a variable that points at itself: do item 2 of "Add a block or a component".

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

The shadcn CLI can bring back two problems. The check finds the first one, and you look for the second one:

1. **An import of the npm `cn` package.** Lint fails with "Import cn from @/lib/utils". Change each `from "cn"` import to `from "@/lib/utils"`. If `lib/utils.ts` now holds `export { cn } from "cn"`, write it back as:

   ```ts
   import { clsx, type ClassValue } from "clsx"
   import { twMerge } from "tailwind-merge"

   export function cn(...inputs: ClassValue[]) {
     return twMerge(clsx(inputs))
   }
   ```

   Then run `corepack pnpm remove cn`.
2. **A CSS variable that points at itself**, such as `--color-primary: var(--color-primary)` in the `@theme inline` block of `app/globals.css`. Find one with `git diff app/globals.css`, and delete that line.

Do not add `--overwrite` to a `@reui` or shadcn item. It can put back the shadcn copy of a pino control. Do not put a token item (`@pino/base`, a gray, or an accent) in the same command as a block or a `@reui` item, with or without `--overwrite`. The ReUI badge then replaces the pino status colors.

## Bump the registry pin

`components.json` pins `@pino` to one commit of `pinoaudrey/ui`, and `@reui` to one commit of `keenthemes/reui`. The pins hold the item files of those two registries. They do not hold the shadcn items that an item pulls in (such as `sidebar` or `card`), or npm package versions. To move `@pino` to a newer commit:

1. Get the new commit SHA:

   ```bash
   git ls-remote https://github.com/pinoaudrey/ui main
   ```

2. Replace the SHA in the `@pino` URL in `components.json`.
3. Install the controls and the blocks again from the new commit:

   ```bash
   pnpm exec shadcn add @pino/button @pino/input @pino/empty @pino/app-shell @pino/page-header @pino/stat-card @pino/empty-state @pino/error-state --overwrite -y
   ```

4. Install the tokens in a separate command. In one command with `stat-card`, the ReUI badge replaces the pino status colors. Put your own gray and accent in place of `gray-zinc` and `accent-blue`:

   ```bash
   pnpm exec shadcn add @pino/base @pino/gray-zinc @pino/accent-blue --overwrite -y
   ```

5. Run `corepack pnpm check`, and do the two fixes in "Add a block or a component".

## Check

```bash
corepack pnpm check
```

It runs the typecheck, lint, and the production build, and stops at the first failure. It needs no CI.

## What the template sets

- `lib/utils.ts` holds `cn` (clsx and tailwind-merge). Lint stops an import of the npm `cn` package.
- `app/globals.css` puts back list markers and link underlines for a plain `ul`, `ol`, or `a` with no class. A styled component keeps the Tailwind reset.
- `app/layout.tsx` loads Inter and sets the `.dark` class from the system setting before the first paint. A strict Content Security Policy must allow that script by its hash.
- `next.config.ts` sends `nosniff`, `DENY` framing, and a strict referrer policy on every response, and drops the `X-Powered-By` header.
- `app/icon.svg` is a placeholder favicon. Replace it.
- Lint turns off two React Compiler rules in `components/ui`, `components/reui`, and `hooks/use-mobile.ts`, because each `shadcn add` writes those files again.
