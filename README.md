# pino ui

The base design system for personal projects. It is a shadcn registry with the base tokens, four gray scales, and ten accents. It also has five form controls with a 3:1 focus outline, an Empty, and five layout blocks. A showcase page shows them on real ReUI components.

## Start a new app

Start every new app from the Next starter. It has the base, Zinc, Blue, the Button, Input, Empty, and the five blocks installed, with `@pino` pinned to a commit:

```bash
corepack pnpm dlx degit@3.10.1 pinoaudrey/ui/templates/next-starter my-app
```

`templates/next-starter/README.md` has the rest: change the accent or gray, add a block, bump the pin.

## Use it in an app

1. Add the registry to the app's `components.json`. Pin `@pino` to a commit, so a push here never changes an app by surprise:

   ```json
   "registries": {
     "@pino": "https://raw.githubusercontent.com/pinoaudrey/ui/<commit>/public/r/{name}.json",
     "@reui": "https://raw.githubusercontent.com/keenthemes/reui/34c839ca20c576c99b1eb16739509431f1e5e1aa/public/r/styles/{style}/{name}.json"
   }
   ```

   Pin `@reui` to a commit of `keenthemes/reui` too. The URL above names the commit that the Next starter uses.

   The blocks name their `@pino` dependencies (such as `@pino/button`) through this namespace, so they install from the same commit. `https://ui.audreyleepino.com/r/{name}.json` serves the latest `main`, for a quick look.

2. Install the base tokens. Add a gray scale and an accent only when you want to change the defaults (Zinc grays and the Blue accent).

   ```bash
   pnpm dlx shadcn@4.24.1 add @pino/base @pino/gray-slate @pino/accent-violet
   ```

   `@pino/base` also adds the `tw-animate-css` and `shadcn/tailwind.css` imports, their packages, and the page rules (see "What the base sets"). A second install adds nothing twice. In a new `create-next-app`, first delete everything in `app/globals.css` after the Tailwind import. Its default `body` and dark mode rules win over the tokens.

   - Grays: `gray-zinc` (default), `gray-neutral`, `gray-slate`, `gray-gray`. They are the Tailwind scales of the same names.
   - Accents: `accent-blue` (default), `accent-sky`, `accent-violet`, `accent-pink`, `accent-forest` (Tailwind green), `accent-coffee`, `accent-orange`, `accent-yellow`, `accent-red`, `accent-ink`.
   - Coffee is a custom brown ramp. Orange and Yellow are the Material Design orange and yellow ramps. Red keeps a tight dark end around `#FF0000`. Ink has no color: the primary button is the near-black text color in light mode and near-white in dark mode.
   - A gray and an accent are separate choices. Every accent passes the contrast check on every gray. For Orange and Yellow, the check skips primary used as text in light mode (see "Button shades").

3. Load Inter. In Next, use `next/font` with the `--font-inter` variable:

   ```tsx
   import { Inter } from "next/font/google"
   const inter = Inter({ variable: "--font-inter", subsets: ["latin"] })
   // <html className={inter.variable}>
   ```

   In another framework, load the Inter font any way you like (for example `@fontsource-variable/inter`). The tokens use `var(--font-inter, "Inter")`, so the family name works with no variable. With no Inter at all, text falls back to the system sans font.

4. Install the pino controls. They replace the shadcn Button, Input, Select, Checkbox, and Toggle and give each a solid 2px focus outline (see "Focus outline"). `@pino/empty` replaces the shadcn Empty and draws its link hover in the accent text color:

   ```bash
   pnpm dlx shadcn@4.24.1 add @pino/button @pino/input @pino/select @pino/checkbox @pino/toggle @pino/empty --overwrite
   ```

   A later `shadcn add` of a shadcn part that needs one of these (for example `toggle-group` needs `toggle`) can put the shadcn copy back. Run the command above again after it.

5. Add components from ReUI and shadcn as usual (`shadcn add @reui/badge`, `shadcn add card`). They read the tokens.

## Blocks

| Block | What it is | Installs |
|---|---|---|
| `@pino/app-shell` | Sidebar nav, header (sidebar toggle, title, actions slot), content area | `sidebar`, `separator`, `@pino/button` |
| `@pino/page-header` | Page title (`h1`) and an actions slot | none |
| `@pino/stat-card` | Label, value, and an optional change badge, on one card | `card`, `@reui/badge` |
| `@pino/empty-state` | Icon, title, and an optional action | `@pino/empty` |
| `@pino/error-state` | Icon, title, body, and a required fix action | `@pino/empty` |

```bash
pnpm dlx shadcn@4.24.1 add @pino/app-shell @pino/page-header @pino/stat-card @pino/empty-state @pino/error-state
```

- With no terminal (an agent or a script), `shadcn add ... -y` can stop at "The file card.tsx already exists" and exit 0. `-y` does not answer that question, and the CLI then writes no more files and no CSS variables. A run that finishes prints how many files it created, updated, or skipped. If there is no such count, commit your work and run the command again with `--overwrite`. Then run the command of step 4 above again, so that the pino controls win. In a terminal, answer `n` for each pino control, such as `input.tsx`.
- No hint text: `PageHeader`, `StatCard`, and `EmptyState` take no `description` or `hint`, and the typecheck refuses one (`registry/checks/no-hint-api.tsx`). In app code, add no subtitle, caption, `CardDescription`, or explaining tooltip either. A title and an action are enough. A problem message is not hint text: an `ErrorState` body says what went wrong and how to fix it.
- No accent edge: do not mark an item with a colored left border or a thin colored bar beside it. Mark the item with font weight, a tint, or a dot. The template test refuses `border-l`, `border-s`, and a thin colored bar.
- The CLI writes each block to `components/<name>.tsx` (for example `components/app-shell.tsx`). Import it from there.
- `ErrorState` needs `action`, and the type is a `ReactElement`, so `null` and a missing action fail the typecheck. Every problem message carries its fix: give it a Retry button, or a link to the exact setting. `registry/checks/error-state-api.tsx` keeps this rule in the typecheck.
- `AppShell` takes a `linkComponent` for the nav links. Pass Next's `Link` in a Next app. The default is a plain `a`.
- A `StatCard` change badge reads only its `label` to a screen reader, so put the direction in the words ("+3 this week"). Its color follows `tone`, which defaults to up = good and down = bad.
- `@pino/stat-card` carries the pino status colors, because the ReUI badge that it installs sets its own. So one command can hold the tokens and the blocks. Do not put a token item and a `@reui` item that you name yourself in one command, with or without `--overwrite`: the ReUI colors then win.
- Install `@pino/app-shell` after `@pino/button`, or with `--overwrite`, so the pino Button wins over the shadcn Button that `sidebar` asks for.

## What the base sets

- Surfaces, text, and borders from one Tailwind gray scale, light and dark (dark mode is the `.dark` class).
- A `field` color for the edge of a field, a select, a checkbox, a toggle, and an outline button. It holds 3:1 on the page, a card, and a popover, on every gray. `--input` stays a light fill tint. A pino control falls back to `--input` when an app has no `--field` yet.
- The Inter font for body and headings.
- The page background and text color on `body`, and a pointer cursor on buttons.
- Square corners (`--radius: 0rem`). Only a pill is round (see "Corners").
- Soft `shadow-xs` and `shadow-sm`.
- Status colors that do not change with the accent: danger is red, warning is amber, success is green, and info is sky.
- One accent color. An accent changes only `primary`, `primary-hover`, `primary-text`, `ring`, `chart-1`, and the sidebar accent. The focus ring and `chart-1` use the button color when it holds 3:1 on the page. If not, they use a darker stop of the accent, or the text color. Forest in dark mode uses its own `mark` color for both.
- The soft surface of an accent (the selected sidebar item) is its 50 stop in light mode. In dark mode it is a 15% tint of the accent text color.

With the Red accent, the danger status is red too. Always give a danger message its icon and its words, so it does not read as a primary action. Use the `@pino/error-state` block or the ReUI `Alert` with an alert icon. Use a `destructive-light` badge with an icon. The showcase shows the Dropped badge and the Discover error state. Form fields need the same care: with Red, a focused field and an invalid field both show a red border, so always show the error text next to an invalid field.

## Corners

Only pills have round corners. Buttons, fields, cards, menus, and every other part are square.

- A pill is a badge with `radius="full"`: `<Badge radius="full">`. The ReUI badge has square corners without it. `@pino/stat-card` sets it on its change badge.
- A dot, such as a status mark or a color swatch, stays a circle.
- To round one part, give it a fixed class such as `rounded-[6px]`. A class such as `rounded-md` reads `--radius`, so it stays square.
- To round a whole app, put `:root:root { --radius: 0.5rem }` in its own theme file. Every `rounded-*` size follows it. A plain `:root` can lose to the base, and the next `@pino/base` install writes over a value in `globals.css`.
- The shadcn Badge goes square, and it has no `radius` option. Use the ReUI badge, or add `className="rounded-full"`.
- The bare `rounded` class is a fixed 4px in Tailwind. Use `rounded-sm`, which reads the token.
- Some shadcn and ReUI parts set a fixed radius, and the token does not change them. For example, the shadcn tooltip arrow has 2px: change its `rounded-[2px]` to `rounded-xs`. Parts that are round by design, such as a switch, a radio, an avatar, or a slider thumb, stay round.

## Button shades

`scripts/tokens.mjs` picks the button shade of each accent. In light mode it tries the 600 stop with white text, then 700, then 800. In dark mode it tries 400 with dark text, then 300. It takes the first stop where every checked pair passes on all four grays. The hover of other shadcn parts (`bg-primary/80`) is one of the pairs, so some accents need a darker stop than the resting button alone would need. Run `pnpm tokens` to see the stop it picks for each accent.

Forest sets its own dark mode colors in `registry/tokens.mjs`, because the green 400 stop is too bright on a dark page. Its button is `#15803D` with white text. Its text, focus ring, `chart-1`, and soft surface use `#4CC381`.

The pino Button hovers to `--primary-hover`. It is a mix over the live `--primary`: 15% black under white text, or 20% white under dark text, in both modes. The hover moves away from the text color, so the text contrast goes up, not down. An app that sets its own `--primary` in `:root` or `.dark` gets a hover of its own color. If such a theme also changes the text from light to dark or back, set `--primary-hover` in it too. Ink is the exception: its button is already near-black or near-white, so its hover fades to the page color and stays above 4.5:1. An app with older pino tokens has no `--primary-hover`, so its Button keeps the old 80% fade. Install `@pino/base` and the accent again to get the new hover.

When no stop passes with white text, the picker tries the 500 and 400 stops with dark text (the near-black of the gray). Orange and Yellow take this path. Such an accent is too light to read as text on a light surface, so in light mode the check skips three pairs: `text-primary` on the page and on a card, and the `primary-light` badge. Forest in dark mode skips the same three pairs, because its button color is too dark to read as text on a dark surface. In those modes, these installed parts draw text or marks too faint to read:

- The ReUI `primary-light` and `primary-outline` badges. Pass `className="text-primary-text dark:text-primary-text"` to fix them (`cn` lets each class win over the badge's own), or use a state badge or an `outline` badge.
- The data grid: sort and pin check marks, the pinned-row icon, the cell selection outline, and its accent borders and bars.
- The edge of a checked checkbox (its check mark stays readable).

No pino part uses `primary` as text. `@pino/empty` draws its link hover in `text-primary-text`. Use `text-primary-text` in your own code too (see "Accent text").

The ReUI badge stays a ReUI part. A pino copy would fork ReUI's file at ReUI's install path, and each `shadcn add @reui/badge` would overwrite it. The class fixes it in one place.

The checked pairs:

- At 4.5:1: body and muted text on each surface, primary and destructive buttons at rest and on hover, the sidebar, and the light and outline badges.
- At 4.5:1: `primary-text` on the page, a card, `muted`, the sidebar, the selected sidebar item, and the `primary-light` badge tint.
- At 3:1: the focus ring and the destructive focus ring on the page, a card, and `muted`.
- At 3:1: the sidebar focus ring on the sidebar, and `chart-1` on the page and on a card.

## Accent text

`--primary-text` (`text-primary-text`) is the accent color for text: links, an accent label, a `primary-light` badge. Use it, not `text-primary`, whenever an accent color is text. `primary` is a fill. On Orange and Yellow in light mode, and on Forest in dark mode, it fails 4.5:1 as text.

The picker keeps the first color that holds 4.5:1 on every surface above, on all four grays. In light mode it tries the button color (when the button has white text), then the 600 to 900 stops. Last, it tries the accent's own `text` list in `registry/tokens.mjs`. In dark mode it tries the button color (or the `mark` color of an accent with its own dark colors), then 400, 300, and 200. Run `pnpm tokens` to see each pick and its lowest ratio.

| Accent | Light | Dark |
|---|---|---|
| Orange | `#9A3412`, 6.64:1 lowest | `#FFA726` (its 400 stop), 6.84:1 lowest |
| Yellow | `#854D0E`, 6.23:1 lowest | `#FFEE58` (its 400 stop), 9.92:1 lowest |
| Forest | the button color | `#4CC381`, 6.08:1 lowest |
| Every other accent | the button color, or a darker stop of the accent | the button color |

The Material orange and yellow ramps have no stop dark enough for text. So each has a `text` color: the Tailwind v3 800 stop, as a fixed hex value. Orange matches the text color of challenge-42. Tailwind v4 changed its 800 stops, so the hex value keeps the match.

## Focus outline

The pino Button, Input, Select, Checkbox, and Toggle draw a solid 2px outline in the `ring` color, 2px off the control, when it has keyboard focus. Input, Select, Checkbox, and Toggle also keep the shadcn border change to `ring`. The destructive Button draws its outline in the `destructive` color. The Select draws the outline on its trigger. The shadcn ToggleGroup reads the Toggle variants, so it gets the outline from `@pino/toggle`.

An invalid control has a red border and a soft red halo. On keyboard focus the halo goes away and the red border stays, so the outline stands on the surface and not on the red.

Some shadcn parts draw the focus mark on the parent and turn it off on the control. The pino Input shows no outline inside an `InputGroup`, and so inside a `Combobox`. The pino Checkbox shows no outline inside a `FieldLabel` choice card. The parent then draws the shadcn 3px ring at 50% `ring`, which is below 3:1. Pino has no override for `input-group`, `combobox`, or `field` yet. `@pino/base` also sets the default outline color to `ring` at full strength, in place of the shadcn `outline-ring/50`. The shadcn default (a 3px ring at 50% `ring`) measured 2.39:1, below the 3:1 that a focus mark needs. The contrast check holds `ring` and `destructive` at 3:1 on every surface that a button sits on, for every gray and accent.

The check does not cover the solid ReUI state badges (`success`, `warning` with white text). They fail 4.5:1, so use the `-light` badge variants for states, as the ReUI rules say.

## Change the tokens

1. Edit `registry/tokens.mjs`. It is the one source.
2. Run `pnpm tokens`. It checks contrast, picks the button shades, checks that the shadcn CLI reads each value as a color, and writes `registry.json`, `registry/base/globals.css`, `app/palettes.css`, and `lib/palettes.ts`.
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
corepack pnpm lint
corepack pnpm build
```

The build does the typecheck of every file, `registry/checks` included. For the typecheck alone, run `corepack pnpm typecheck`.

In `components/ui`, `components/reui`, and `hooks/use-mobile.ts`, lint turns off two React Compiler rules (`react-hooks/refs`, `react-hooks/set-state-in-effect`). The shadcn CLI writes those files, the upstream code breaks those rules, and each `shadcn add` overwrites a local fix. Every other rule stays on.

Vercel skips the build of a commit that changes only `templates/` or this README (`scripts/vercel-ignore.sh`). To build such a commit anyway, redeploy it from Vercel and clear "Use project's Ignore Build Step".
