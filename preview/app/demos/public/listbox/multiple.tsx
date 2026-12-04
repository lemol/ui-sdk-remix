import { clientEntry } from "remix/component"
import { Listbox, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxItemIndicator } from "ui-sdk-remix/listbox"

// Several values at once. Shift with the arrow keys extends the selection.
export const ListboxMultiple = clientEntry(import.meta.url, function ListboxMultiple() {
  return () => (
    <Listbox name="toppings" aria-label="Toppings" multiple defaultValue={["basil", "mozzarella"]}>
      <ListboxGroup>
        <ListboxGroupLabel>Cheese</ListboxGroupLabel>
        <ListboxItem value="mozzarella">
          Mozzarella
          <ListboxItemIndicator />
        </ListboxItem>
        <ListboxItem value="parmesan">
          Parmesan
          <ListboxItemIndicator />
        </ListboxItem>
        <ListboxItem value="gorgonzola">
          Gorgonzola
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxGroup>
      <ListboxGroup>
        <ListboxGroupLabel>Greens</ListboxGroupLabel>
        <ListboxItem value="basil">
          Basil
          <ListboxItemIndicator />
        </ListboxItem>
        <ListboxItem value="rocket">
          Rocket
          <ListboxItemIndicator />
        </ListboxItem>
        <ListboxItem value="spinach">
          Spinach
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxGroup>
    </Listbox>
  )
})
