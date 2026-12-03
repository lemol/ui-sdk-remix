import { describe, expect, test } from "bun:test"
import type { RemixNode } from "remix/component"
import { renderToString } from "remix/component/server"
import { Autocomplete, AutocompleteInput, AutocompleteLabel } from "../../src/autocomplete.tsx"
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxLabel } from "../../src/combobox.tsx"
import {
  Command,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "../../src/command.tsx"
import { Field, FieldLabel } from "../../src/field.tsx"
import { Listbox, ListboxItem } from "../../src/listbox.tsx"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../src/select.tsx"
import { Tree, TreeGroup, TreeItem, TreeItemLabel } from "../../src/tree.tsx"

const html = (node: RemixNode) => renderToString(node)

/** The opening tag of the first element with this `data-slot`. */
const tag = (markup: string, slot: string) =>
  markup.match(new RegExp(`<[a-z0-9]+ [^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? ""

const idOf = (opening: string) => opening.match(/ id="([^"]+)"/)?.[1]

describe("lists on the server", () => {
  test("a closed Select shows the selected item's label, learned from its children", async () => {
    const markup = await html(
      <Select name="fruit" defaultValue="b">
        <SelectLabel>Fruit</SelectLabel>
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="a">
            <SelectItemText>Apple</SelectItemText>
          </SelectItem>
          <SelectItem value="b">
            <SelectItemIndicator>✓</SelectItemIndicator>
            <SelectItemText>Banana</SelectItemText>
          </SelectItem>
        </SelectContent>
      </Select>,
    )
    const trigger = tag(markup, "select-trigger")
    expect(trigger).toContain('role="combobox"')
    expect(trigger).toContain('aria-expanded="false"')
    expect(trigger).toContain('aria-haspopup="listbox"')
    expect(trigger).toContain(`aria-labelledby="${idOf(tag(markup, "select-label"))}"`)
    // The indicator's ✓ isn't part of the label.
    expect(markup).toMatch(/data-slot="select-value"[^>]*>Banana<\/span>/)
    expect(markup).not.toContain("Apple")
    const input = tag(markup, "select-form-input")
    expect(input).toMatch(/^<textarea/)
    expect(input).toContain('name="fruit"')
    expect(markup).toMatch(/data-slot="select-form-input"[^>]*>b<\/textarea>/)
  })

  test("a Select without a value shows its placeholder; a multiple one renders an input per value", async () => {
    const empty = await html(
      <Select items={["x", "y"]}>
        <SelectTrigger>
          <SelectValue placeholder="Pick one" />
        </SelectTrigger>
      </Select>,
    )
    expect(empty).toMatch(/data-slot="select-value"[^>]*>Pick one</)

    const multiple = await html(
      <Select name="tags" multiple defaultValue={["x", "z"]} items={["x", "y", "z"]}>
        <SelectTrigger />
      </Select>,
    )
    const values = [...multiple.matchAll(/<input [^>]*data-slot="select-value-input"[^>]*>/g)].map((match) => match[0])
    expect(values).toHaveLength(2)
    expect(values[0]).toContain('name="tags"')
    expect(values[0]).toContain('value="x"')
    expect(values[1]).toContain('value="z"')
  })

  test("a Select trigger inside a Field takes its label, and the Select its name", async () => {
    const markup = await html(
      <Field name="country">
        <FieldLabel>Country</FieldLabel>
        <Select items={["ao", "pt"]} defaultValue="pt">
          <SelectTrigger />
        </Select>
      </Field>,
    )
    const trigger = tag(markup, "select-trigger")
    expect(trigger).toContain(`aria-labelledby="${idOf(tag(markup, "field-label"))}"`)
    expect(tag(markup, "select-form-input")).toContain('name="country"')
  })

  test("Combobox renders its input with the selected label and its form input", async () => {
    const markup = await html(
      <Combobox name="fruit" defaultValue="b">
        <ComboboxLabel>Fruit</ComboboxLabel>
        <ComboboxInput />
        <ComboboxContent>
          <ComboboxItem value="a">Apple</ComboboxItem>
          <ComboboxItem value="b">Banana</ComboboxItem>
        </ComboboxContent>
      </Combobox>,
    )
    const input = tag(markup, "combobox-input")
    expect(input).toContain('role="combobox"')
    expect(input).toContain('value="Banana"')
    expect(input).toContain('aria-expanded="false"')
    expect(tag(markup, "combobox-label")).toContain(`for="${idOf(input)}"`)
    expect(tag(markup, "combobox-form-input")).toContain('name="fruit"')
  })

  test("Autocomplete renders a labelled combobox input", async () => {
    const markup = await html(
      <Autocomplete items={["one", "two"]}>
        <AutocompleteLabel>Search</AutocompleteLabel>
        <AutocompleteInput />
      </Autocomplete>,
    )
    const input = tag(markup, "autocomplete-input")
    expect(input).toContain('role="combobox"')
    expect(input).toContain('aria-autocomplete="list"')
    expect(tag(markup, "autocomplete-label")).toContain(`for="${idOf(input)}"`)
  })

  test("Listbox renders its options, selection and hidden inputs", async () => {
    const markup = await html(
      <Listbox name="size" aria-label="Size" multiple defaultValue={["m"]}>
        <ListboxItem value="s">Small</ListboxItem>
        <ListboxItem value="m">Medium</ListboxItem>
      </Listbox>,
    )
    expect(tag(markup, "listbox")).toContain('role="listbox"')
    expect(tag(markup, "listbox")).toContain('aria-multiselectable="true"')
    expect(markup).toMatch(/aria-selected="false"[^>]*>Small</)
    expect(markup).toMatch(/aria-selected="true"[^>]*>Medium</)
    expect(tag(markup, "listbox-value-input")).toContain('value="m"')

    const data = await html(<Listbox aria-label="Data" items={["one", "two"]} />)
    expect(data).toContain(">one</div>")
    expect(data).toContain(">two</div>")
  })

  test("Command renders its input, list, groups and shortcuts", async () => {
    const markup = await html(
      <Command aria-label="Commands">
        <CommandInput />
        <CommandList>
          <CommandGroup>
            <CommandGroupLabel>Files</CommandGroupLabel>
            <CommandItem value="new" shortcut="Mod+N">
              New
              <CommandShortcut />
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>,
    )
    const list = tag(markup, "command-list")
    expect(tag(markup, "command-input")).toContain(`aria-controls="${idOf(list)}"`)
    expect(tag(markup, "command-group")).toContain('role="group"')
    expect(tag(markup, "command-item")).toContain('role="option"')
    expect(tag(markup, "command-item")).toContain("aria-keyshortcuts=")
    expect(markup).toMatch(/data-slot="command-shortcut"[^>]*>[^<]*N/)

    const data = await html(<Command aria-label="Data" items={["copy", "paste"]} />)
    expect(data).toContain('data-slot="command-list"')
    expect(data).toContain(">copy</div>")
  })

  test("Tree renders levels, expansion and its items from data", async () => {
    const markup = await html(
      <Tree aria-label="Files" defaultExpanded={["src"]}>
        <TreeItem value="src">
          <TreeItemLabel>src</TreeItemLabel>
          <TreeGroup>
            <TreeItem value="index">
              <TreeItemLabel>index.ts</TreeItemLabel>
            </TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value="lib">
          <TreeItemLabel>lib</TreeItemLabel>
          <TreeGroup>
            <TreeItem value="util">
              <TreeItemLabel>util.ts</TreeItemLabel>
            </TreeItem>
          </TreeGroup>
        </TreeItem>
      </Tree>,
    )
    expect(tag(markup, "tree")).toContain('role="tree"')
    expect(markup).toMatch(/aria-level="1" aria-expanded="true"/)
    expect(markup).toMatch(/aria-level="2"[^>]*>[^]*index\.ts/)
    expect(markup).toMatch(/id="[^"]*-item-lib"[^>]*aria-expanded="false"/)
    expect(markup).not.toContain("util.ts")

    const data = await html(
      <Tree aria-label="Data" items={[{ value: "docs", label: "docs", children: [{ value: "a", label: "a.md" }] }]} />,
    )
    expect(data).toContain(">docs</span>")
    expect(data).toMatch(/aria-expanded="false"/)
  })

  test("parts outside their root say so", async () => {
    expect(html(<SelectTrigger />)).rejects.toThrow("<SelectTrigger> must be used inside <Select>.")
    expect(html(<CommandList />)).rejects.toThrow("<CommandList> must be used inside <Command>.")
  })
})
