import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // The shadcn CLI writes `cn` imports from the npm `cn` package. The app's own `cn` lives in lib/utils.ts.
    rules: {
      "no-restricted-imports": ["error", { paths: [{ name: "cn", message: "Import cn from @/lib/utils." }] }],
    },
  },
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
