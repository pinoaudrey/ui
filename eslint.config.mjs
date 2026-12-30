import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const lockfile = readFileSync(new URL("./pnpm-lock.yaml", import.meta.url));

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The lint cache clears when this config changes, but most plugins put no version in it.
    // The hash clears the cache after an upgrade too.
    settings: { lockfile: createHash("sha256").update(lockfile).digest("hex") },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Each template is its own app with its own lint config.
    "templates/**",
    // Each agent worktree is a full copy of this repo.
    ".claude/worktrees/**",
  ]),
  {
    // The shadcn CLI writes these files and overwrites them on each `shadcn add`.
    // Upstream code breaks these two React Compiler rules; every other rule stays on.
    files: ["components/ui/**", "components/reui/**", "hooks/use-mobile.ts"],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);

export default eslintConfig;
