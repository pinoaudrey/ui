// The component and block items of the registry. scripts/tokens.mjs adds them to registry.json after the theme items.
// A dependency on another item of this registry uses the @pino namespace. Point @pino at the same pinned URL as the item.

import { statusVars } from "./tokens.mjs"

const file = (path, type = "registry:component") => ({ path, type })

export const items = [
  {
    name: "button",
    type: "registry:ui",
    title: "Button",
    description:
      "The shadcn Button with a solid 2px focus outline in the ring color, which holds 3:1 on every gray and accent. Replaces the shadcn button.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [file("components/ui/button.tsx", "registry:ui")],
  },
  {
    name: "input",
    type: "registry:ui",
    title: "Input",
    description: "The shadcn Input with a solid 2px focus outline in the ring color, which holds 3:1 on every gray and accent. Replaces the shadcn input.",
    dependencies: ["@base-ui/react"],
    registryDependencies: ["utils"],
    files: [file("components/ui/input.tsx", "registry:ui")],
  },
  {
    name: "select",
    type: "registry:ui",
    title: "Select",
    description: "The shadcn Select with a solid 2px focus outline in the ring color, which holds 3:1 on every gray and accent on the trigger. Replaces the shadcn select.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils"],
    files: [file("components/ui/select.tsx", "registry:ui")],
  },
  {
    name: "checkbox",
    type: "registry:ui",
    title: "Checkbox",
    description: "The shadcn Checkbox with a solid 2px focus outline in the ring color, which holds 3:1 on every gray and accent. Replaces the shadcn checkbox.",
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["utils"],
    files: [file("components/ui/checkbox.tsx", "registry:ui")],
  },
  {
    name: "toggle",
    type: "registry:ui",
    title: "Toggle",
    description:
      "The shadcn Toggle with a solid 2px focus outline in the ring color, which holds 3:1 on every gray and accent. Replaces the shadcn toggle, and the shadcn toggle-group reads its variants.",
    dependencies: ["@base-ui/react", "class-variance-authority"],
    registryDependencies: ["utils"],
    files: [file("components/ui/toggle.tsx", "registry:ui")],
  },
  {
    name: "empty",
    type: "registry:ui",
    title: "Empty",
    description:
      "The shadcn Empty with the link hover in primary-text, which holds 4.5:1 on every accent. Replaces the shadcn empty.",
    dependencies: ["class-variance-authority"],
    registryDependencies: ["utils"],
    files: [file("components/ui/empty.tsx", "registry:ui")],
  },
  {
    name: "app-shell",
    type: "registry:block",
    title: "App shell",
    description: "A sidebar with the nav, a header with the sidebar toggle, a title and an actions slot, and the content area.",
    dependencies: ["lucide-react"],
    registryDependencies: ["sidebar", "separator", "@pino/button"],
    files: [file("registry/blocks/app-shell.tsx")],
  },
  {
    name: "page-header",
    type: "registry:block",
    title: "Page header",
    description: "The page title and an actions slot. It takes no description.",
    registryDependencies: ["utils"],
    files: [file("registry/blocks/page-header.tsx")],
  },
  {
    name: "stat-card",
    type: "registry:block",
    title: "Stat card",
    description: "A label, a value, and an optional change badge, on one card. It takes no hint.",
    dependencies: ["lucide-react"],
    registryDependencies: ["card", "@reui/badge"],
    // The ReUI badge item sets its own status colors. The CLI merges a dependency first, so these win.
    cssVars: statusVars,
    files: [file("registry/blocks/stat-card.tsx")],
  },
  {
    name: "empty-state",
    type: "registry:block",
    title: "Empty state",
    description: "An icon, a title, and an optional action, for a list with nothing in it yet. It takes no explaining body.",
    dependencies: ["lucide-react"],
    registryDependencies: ["@pino/empty"],
    files: [file("registry/blocks/empty-state.tsx")],
  },
  {
    name: "error-state",
    type: "registry:block",
    title: "Error state",
    description:
      "An icon, a title, a body, and a required fix action such as Retry. The type does not allow an error with no action.",
    dependencies: ["lucide-react"],
    registryDependencies: ["@pino/empty"],
    files: [file("registry/blocks/error-state.tsx")],
  },
]
