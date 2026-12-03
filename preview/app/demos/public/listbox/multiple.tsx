import { clientEntry } from "remix/component"
import { Listbox, ListboxGroup, ListboxGroupLabel, ListboxItem } from "ui-sdk-remix/listbox"

// Several values at once. Shift with the arrow keys extends the selection.
export const ListboxMultiple = clientEntry(import.meta.url, function ListboxMultiple() {
  return () => (
    <Listbox class="listbox listbox-compact" name="toppings" aria-label="Toppings" multiple defaultValue={["basil", "mozzarella"]}>
      <ListboxGroup>
        <ListboxGroupLabel class="listbox-group-label">Cheese</ListboxGroupLabel>
        <ListboxItem class="listbox-item" value="mozzarella">Mozzarella</ListboxItem>
        <ListboxItem class="listbox-item" value="parmesan">Parmesan</ListboxItem>
        <ListboxItem class="listbox-item" value="gorgonzola">Gorgonzola</ListboxItem>
      </ListboxGroup>
      <ListboxGroup>
        <ListboxGroupLabel class="listbox-group-label">Greens</ListboxGroupLabel>
        <ListboxItem class="listbox-item" value="basil">Basil</ListboxItem>
        <ListboxItem class="listbox-item" value="rocket">Rocket</ListboxItem>
        <ListboxItem class="listbox-item" value="spinach">Spinach</ListboxItem>
      </ListboxGroup>
    </Listbox>
  )
})
