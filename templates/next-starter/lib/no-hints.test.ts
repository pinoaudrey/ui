import { readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it } from "vitest"

const ROOT = join(__dirname, "..")
const SCANNED = ["app", "components", "lib"]
const VENDOR = ["components/ui/", "components/reui/"]
const PROBLEM_TEXT = ["components/error-state.tsx"]
const FIX = "Remove the hint text. A problem message and its fix go in ErrorState."

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : []
  })
}

const files = SCANNED.flatMap((dir) => sourceFiles(join(ROOT, dir)))
  .map((path) => ({ path: relative(ROOT, path), text: readFileSync(path, "utf8") }))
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
    expect(offenders(/\bsubtitle[=:]|\bhint[=:?]/), FIX).toEqual([])
  })

  it("points no field at a hint or a description", () => {
    expect(offenders(/-(hint|description)\b/), FIX).toEqual([])
  })

  it("shows no emoji", () => {
    expect(offenders(/\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u), FIX).toEqual([])
  })
})
