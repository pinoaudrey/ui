import { readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it } from "vitest"

const ROOT = join(__dirname, "..")
const SCANNED = ["app", "components", "lib"]
const VENDOR = ["components/ui/", "components/reui/"]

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

const offenders = (pattern: RegExp) =>
  files.filter(({ text }) => pattern.test(text)).map(({ path }) => path)

describe("no hint text", () => {
  it("scans the app source", () => {
    expect(files.map(({ path }) => path)).toContain("app/page.tsx")
  })

  it("uses no card description, subtitle, or field hint", () => {
    expect(offenders(/<CardDescription|\bsubtitle[=:]|\bhint[=:?]/)).toEqual([])
  })

  it("points no field at a hint or a description", () => {
    expect(offenders(/-(hint|description)\b/)).toEqual([])
  })

  it("shows no emoji", () => {
    // Extended_Pictographic also holds the copyright, registered, and trademark signs, which are plain text.
    expect(offenders(/(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u)).toEqual([])
  })
})
