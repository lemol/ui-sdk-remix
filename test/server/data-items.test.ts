import { describe, expect, test } from "bun:test"
import { dataItems } from "../../src/select.tsx"

describe("dataItems", () => {
  test("puts each group's items in its place, leaves out separators, and reads a string as an item", () => {
    const items = dataItems([
      "a",
      { type: "separator" } as const,
      { type: "group", label: "More", items: ["b", { value: "c", label: "C" }] } as const,
      { value: "d", label: "D" },
    ])
    expect(items).toEqual([
      { value: "a", label: "a" },
      { value: "b", label: "b" },
      { value: "c", label: "C" },
      { value: "d", label: "D" },
    ])
  })
})
