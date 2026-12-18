// The component and block items of the registry. scripts/tokens.mjs adds them to registry.json after the theme items.
// A dependency on another item of this registry uses the @pino namespace. Point @pino at the same pinned URL as the item.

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
    description: "The page title, an optional description, and an actions slot.",
    registryDependencies: ["utils"],
    files: [file("registry/blocks/page-header.tsx")],
  },
  {
    name: "stat-card",
    type: "registry:block",
    title: "Stat card",
    description: "A label, a value, an optional change badge, and an optional hint, on one card.",
    dependencies: ["lucide-react"],
    registryDependencies: ["card", "@reui/badge"],
    files: [file("registry/blocks/stat-card.tsx")],
  },
  {
    name: "empty-state",
    type: "registry:block",
    title: "Empty state",
    description: "An icon, a title, a body, and an optional action, for a list with nothing in it yet.",
    dependencies: ["lucide-react"],
    registryDependencies: ["empty"],
    files: [file("registry/blocks/empty-state.tsx")],
  },
  {
    name: "error-state",
    type: "registry:block",
    title: "Error state",
    description:
      "An icon, a title, a body, and a required fix action such as Retry. The type does not allow an error with no action.",
    dependencies: ["lucide-react"],
    registryDependencies: ["empty"],
    files: [file("registry/blocks/error-state.tsx")],
  },
]
