# next-starter

A Next app on the pino design system: Next 16, React 19, TypeScript strict, Tailwind v4, and the `@pino` registry. The base tokens, Zinc grays, the Blue accent, the pino Button, and the five layout blocks are already installed, so a new app needs no registry fetch.

## Create an app

```bash
npx degit pinoaudrey/ui/templates/next-starter my-app
```

```bash
cd my-app && corepack pnpm install && corepack pnpm dev
```

Open `http://localhost:3000`. The example page is `app/page.tsx`. Light and dark mode follow the system setting.

## Change the accent

```bash
corepack pnpm exec shadcn add @pino/accent-violet --overwrite
```

Accents: `blue`, `sky`, `violet`, `pink`, `forest`, `coffee`, `orange`, `yellow`, `red`, `ink`. The [registry README](https://github.com/pinoaudrey/ui#use-it-in-an-app) says what each one does.

## Change the gray

```bash
corepack pnpm exec shadcn add @pino/gray-slate --overwrite
```

Grays: `zinc`, `neutral`, `slate`, `gray`.

## Add a block or a component

```bash
corepack pnpm exec shadcn add @reui/alert
```

After each add, do these checks. The shadcn CLI can bring these problems back:

1. Run `git diff lib/utils.ts`. If the CLI changed it to `export { cn } from "cn"`, restore it with `git checkout HEAD -- lib/utils.ts`.
2. Run `grep -rn 'from "cn"' components hooks`. Change each match to `from "@/lib/utils"`, then run `corepack pnpm remove cn`.
3. Look in the `@theme inline` block of `app/globals.css` for a line that points at itself, such as `--color-primary: var(--color-primary)`. Delete that line.
4. Run `corepack pnpm check`.

Install `@pino/app-shell` after `@pino/button`, or with `--overwrite`, so the pino Button wins over the shadcn Button.

## Bump the registry pin

`components.json` pins `@pino` to one commit of `pinoaudrey/ui`, so a push there never changes this app by surprise. To move to a newer commit:

1. Get the new commit SHA:

   ```bash
   git ls-remote https://github.com/pinoaudrey/ui main
   ```

2. Replace the SHA in the `@pino` URL in `components.json`.
3. Install the items again from the new commit. Put your own gray and accent in place of `gray-zinc` and `accent-blue`:

   ```bash
   corepack pnpm exec shadcn add @pino/base @pino/gray-zinc @pino/accent-blue @pino/button --overwrite
   ```

4. Do the checks in "Add a block or a component".

## Check

```bash
corepack pnpm check
```

It runs the typecheck, lint, and the production build, and stops at the first failure. No CI is needed.

## What the template sets

- `lib/utils.ts` holds `cn` (clsx and tailwind-merge). Import it from `@/lib/utils`, never from the npm `cn` package.
- `app/globals.css` puts back list markers and link underlines for a plain `ul`, `ol`, or `a` with no class. A styled component keeps the Tailwind reset.
- `app/layout.tsx` loads Inter and sets the `.dark` class from the system setting before the first paint.
- `app/icon.svg` is a placeholder favicon. Replace it.
- Lint turns off two React Compiler rules in `components/ui`, `components/reui`, and `hooks/use-mobile.ts`, because each `shadcn add` writes those files again.
