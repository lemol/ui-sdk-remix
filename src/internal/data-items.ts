/** A string entry of list data is an item whose value and label are the string, as core reads it. */
type AsItem<Entry> = Entry extends string ? { value: Entry; label: string } : Entry

/** An entry of list data as items: a group's items, or none for a separator. */
export type DataItem<Entry> = Entry extends { type: "separator" }
  ? never
  : Entry extends { type: "group"; items: readonly (infer Item)[] }
    ? AsItem<Item>
    : AsItem<Entry>

const asItem = (entry: unknown) => (typeof entry === "string" ? { value: entry, label: entry } : entry)

/**
 * List data's items, in order, as core reads them: each group's items in
 * its place, no separators, and a string as an item whose value and label
 * are the string. For a reader that writes the items a list state holds,
 * like the ones core filtered, as its own markup.
 * @stable
 */
export function dataItems<Entry>(data: readonly Entry[]): DataItem<Entry>[] {
  const items: unknown[] = []
  for (const entry of data) {
    if (typeof entry === "object" && entry !== null && "type" in entry) {
      if (entry.type === "group") {
        items.push(...(entry as unknown as { items: readonly unknown[] }).items.map(asItem))
        continue
      }
      if (entry.type === "separator") {
        continue
      }
    }
    items.push(asItem(entry))
  }
  return items as DataItem<Entry>[]
}
