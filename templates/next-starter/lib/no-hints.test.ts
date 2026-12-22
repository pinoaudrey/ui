import { readdirSync, readFileSync } from "node:fs"
import { join, relative, sep } from "node:path"
import { describe, expect, it } from "vitest"

const ROOT = join(__dirname, "..")
const SCANNED = ["app", "components", "lib"]
const VENDOR = ["components/ui/", "components/reui/"]
const PROBLEM_TEXT = ["components/error-state.tsx"]
const FIX = "Remove the hint text. A problem message and its fix go in ErrorState."
const EMOJI_FIX = "Remove the emoji, or use a lucide icon."
const EDGE_FIX = "Remove the colored edge or bar. Mark the item with font weight, a tint, or a dot drawn with size-*."
const SIDE_BORDER = /\bborder-[ls](?:-[\w./[\]#-]+)?(?=[\s"'`]|$)|\bborderLeft\w*|\bborderInlineStart\w*|\bborder-left\b|\bshadow-\[inset_[1-9]|\b(?:before|after):w-(?:px|0\.5|1|1\.5)\b/
const THIN_BAR = /(?<![\w-])w-(?:px|0\.5|1|1\.5|\[[1-6]px\])(?![\w./])[^"'`]*\bbg-(?!muted|border|transparent)|\bbg-(?!muted|border|transparent)[^"'`]*(?<![\w-])w-(?:px|0\.5|1|1\.5|\[[1-6]px\])(?![\w./])/

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : []
  })
}

const files = SCANNED.flatMap((dir) => sourceFiles(join(ROOT, dir)))
  .map((path) => ({ path: relative(ROOT, path).split(sep).join("/"), text: readFileSync(path, "utf8") }))
  .filter(({ path }) => !VENDOR.some((dir) => path.startsWith(dir)))

function offenders(pattern: RegExp, skip: string[] = []) {
  return files
    .filter(({ path }) => !skip.includes(path))
    .flatMap(({ path, text }) =>
      text.split("\n").flatMap((line, index) => {
        const match = line.match(pattern)
        return match ? [`${path}:${index + 1}: ${match[0]}`] : []
      }),
    )
}

describe("no hint text", () => {
  it("scans the app source", () => {
    expect(files.map(({ path }) => path)).toContain("app/page.tsx")
  })

  it("uses no card, empty, or sheet description", () => {
    expect(offenders(/<(Card|Empty|Sheet)Description\b/, PROBLEM_TEXT), FIX).toEqual([])
  })

  it("uses no subtitle or field hint", () => {
    expect(offenders(/\bsubtitle\s*[=:]|\bhint\s*[=:?]/), FIX).toEqual([])
  })

  it("points no field at a hint or a description", () => {
    expect(offenders(/-(hint|description)\b/), FIX).toEqual([])
  })

  it("shows no emoji", () => {
    expect(offenders(/\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u), EMOJI_FIX).toEqual([])
  })

  it("draws no accent edge or bar beside an item", () => {
    expect(offenders(SIDE_BORDER), EDGE_FIX).toEqual([])
    expect(offenders(THIN_BAR), EDGE_FIX).toEqual([])
  })
})
