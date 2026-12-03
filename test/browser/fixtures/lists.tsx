import { on, type Handle } from "remix/component"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteLabel,
} from "../../../src/autocomplete.tsx"
import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
} from "../../../src/combobox.tsx"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPage,
  CommandShortcut,
} from "../../../src/command.tsx"
import { Listbox, ListboxGroup, ListboxGroupLabel, ListboxItem } from "../../../src/listbox.tsx"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../../src/select.tsx"
import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "../../../src/tree.tsx"
import { log, mount } from "./mount.tsx"

const formData = (form: HTMLFormElement) => new URLSearchParams(new FormData(form) as never).toString()

function Selects(handle: Handle) {
  let fruit = "apple"
  return () => (
    <section data-testid="selects">
      <form
        data-testid="select-form"
        mix={on("submit", (event) => {
          event.preventDefault()
          log(`select-submit:${formData(event.currentTarget)}`)
        })}
      >
        <Select name="color" defaultValue="green">
          <SelectLabel>Color</SelectLabel>
          <SelectTrigger data-testid="color-trigger" />
          <SelectContent data-testid="color-content">
            <SelectGroup>
              <SelectGroupLabel>Warm</SelectGroupLabel>
              <SelectItem value="red">
                <SelectItemIndicator>✓</SelectItemIndicator>
                <SelectItemText>Red</SelectItemText>
              </SelectItem>
              <SelectItem value="orange">
                <SelectItemText>Orange</SelectItemText>
              </SelectItem>
            </SelectGroup>
            <SelectGroup>
              <SelectGroupLabel>Cool</SelectGroupLabel>
              <SelectItem value="green">
                <SelectItemText>Green</SelectItemText>
              </SelectItem>
              <SelectItem value="blue">
                <SelectItemText>Blue</SelectItemText>
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select name="tags" multiple defaultValue={["a"]} items={["a", "b", "c"]}>
          <SelectLabel>Tags</SelectLabel>
          <SelectTrigger data-testid="tags-trigger" />
        </Select>
        <button type="submit">Submit selects</button>
      </form>

      <Select
        value={fruit}
        onValueChange={(next) => {
          fruit = next as string
          handle.update()
        }}
        items={[
          { value: "apple", label: "Apple" },
          { value: "pear", label: "Pear" },
        ]}
      >
        <SelectLabel>Fruit</SelectLabel>
        <SelectTrigger data-testid="fruit-trigger">
          <SelectValue placeholder="Pick a fruit" />
        </SelectTrigger>
      </Select>
      <output data-testid="fruit">{fruit}</output>
      <button
        data-testid="fruit-reset"
        mix={on("click", () => {
          fruit = "pear"
          handle.update()
        })}
      >
        Pear
      </button>
    </section>
  )
}

const fruits = ["Apple", "Apricot", "Banana", "Cherry"]
const towns = [
  { value: "lisbon", label: "Lisbon" },
  { value: "luanda", label: "Luanda" },
  { value: "london", label: "London" },
]

function Comboboxes(handle: Handle) {
  let picked: string[] = ["lisbon"]
  return () => (
    <section data-testid="comboboxes">
      <form
        data-testid="combobox-form"
        mix={on("submit", (event) => {
          event.preventDefault()
          log(`combobox-submit:${formData(event.currentTarget)}`)
        })}
      >
        <Combobox name="fruit">
          <ComboboxLabel>Fruit</ComboboxLabel>
          <ComboboxInput data-testid="fruit-input" />
          <ComboboxContent data-testid="fruit-content">
            <ComboboxList>
              {fruits.map((fruit) => (
                <ComboboxItem key={fruit} value={fruit.toLowerCase()} label={fruit}>
                  <ComboboxItemText>{fruit}</ComboboxItemText>
                </ComboboxItem>
              ))}
            </ComboboxList>
            <ComboboxEmpty>No fruit</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>

        <Combobox
          name="towns"
          multiple
          items={towns}
          value={picked}
          onValueChange={(next) => {
            picked = next as string[]
            handle.update()
          }}
        >
          <ComboboxLabel>Towns</ComboboxLabel>
          <ComboboxChips data-testid="town-chips">
            {picked.map((town) => (
              <ComboboxChip key={town} value={town}>
                {(state) => (
                  <>
                    {state.label}
                    <ComboboxChipRemove aria-label={`Remove ${state.label}`}>×</ComboboxChipRemove>
                  </>
                )}
              </ComboboxChip>
            ))}
          </ComboboxChips>
          <ComboboxInput data-testid="towns-input" />
        </Combobox>
        <output data-testid="towns">{picked.join(",")}</output>
        <button type="submit">Submit comboboxes</button>
      </form>
    </section>
  )
}

function Autocompletes(handle: Handle) {
  let submitted = ""
  return () => (
    <section data-testid="autocompletes">
      <Autocomplete
        items={["react", "remix", "redux", "svelte"]}
        onSubmit={(value) => {
          submitted = String(value)
          handle.update()
        }}
      >
        <AutocompleteLabel>Library</AutocompleteLabel>
        <AutocompleteInput data-testid="library-input" />
        <AutocompleteContent data-testid="library-content" />
        <AutocompleteEmpty>Nothing</AutocompleteEmpty>
      </Autocomplete>
      <output data-testid="library">{submitted}</output>
    </section>
  )
}

function Listboxes() {
  return () => (
    <section data-testid="listboxes">
      <form
        data-testid="listbox-form"
        mix={on("submit", (event) => {
          event.preventDefault()
          log(`listbox-submit:${formData(event.currentTarget)}`)
        })}
      >
        <Listbox name="size" aria-label="Size" defaultValue="m">
          <ListboxGroup>
            <ListboxGroupLabel>Sizes</ListboxGroupLabel>
            <ListboxItem value="s">Small</ListboxItem>
            <ListboxItem value="m">Medium</ListboxItem>
            <ListboxItem value="l">Large</ListboxItem>
          </ListboxGroup>
        </Listbox>
        <Listbox name="toppings" aria-label="Toppings" multiple items={["cheese", "olives", "basil"]} />
        <button type="submit">Submit listboxes</button>
      </form>
    </section>
  )
}

function Commands() {
  return () => (
    <section data-testid="commands">
      <Command aria-label="Commands" onAction={(value) => log(`command:${String(value)}`)}>
        <CommandInput data-testid="command-input" placeholder="Search" />
        <CommandList>
          <CommandPage>
            <CommandGroup>
              <CommandGroupLabel>Files</CommandGroupLabel>
              <CommandItem value="new-file" shortcut="Mod+N">
                New file
                <CommandShortcut />
              </CommandItem>
              <CommandItem value="open-file">Open file</CommandItem>
              <CommandItem value="theme" page="theme">
                Change theme…
              </CommandItem>
            </CommandGroup>
          </CommandPage>
          <CommandPage value="theme">
            <CommandItem value="dark">Dark</CommandItem>
            <CommandItem value="light">Light</CommandItem>
          </CommandPage>
          <CommandEmpty>No results</CommandEmpty>
        </CommandList>
      </Command>

      <Command aria-label="Data commands" items={["copy", "paste", "cut"]}>
        <CommandInput data-testid="data-command-input" />
      </Command>
    </section>
  )
}

function Trees() {
  return () => (
    <section data-testid="trees">
      <Tree aria-label="Files" onAction={(value) => log(`tree:${String(value)}`)}>
        <TreeItem value="src">
          <TreeItemIndicator />
          <TreeItemLabel>src</TreeItemLabel>
          <TreeGroup>
            <TreeItem value="index">
              <TreeItemLabel>index.ts</TreeItemLabel>
            </TreeItem>
            <TreeItem value="lib">
              <TreeItemLabel>lib</TreeItemLabel>
              <TreeGroup>
                <TreeItem value="util">
                  <TreeItemLabel>util.ts</TreeItemLabel>
                </TreeItem>
              </TreeGroup>
            </TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value="readme">
          <TreeItemLabel>README.md</TreeItemLabel>
        </TreeItem>
      </Tree>

      <Tree
        aria-label="Data tree"
        items={[{ value: "docs", label: "docs", children: [{ value: "guide", label: "guide.md" }] }]}
        defaultExpanded={["docs"]}
      />
    </section>
  )
}

function App() {
  return () => (
    <main>
      <Selects />
      <Comboboxes />
      <Autocompletes />
      <Listboxes />
      <Commands />
      <Trees />
    </main>
  )
}

mount(<App />)
