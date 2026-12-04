import {
  autocomplete as autocompletePrimitive,
  type AutocompleteContentProps,
  type AutocompleteContentState,
  type AutocompleteEmptyState,
  type AutocompleteInputState,
  type AutocompleteItemTextState,
  type AutocompleteOptions,
} from "@ui-sdk/core/autocomplete"
import type { Handle, RemixNode } from "remix/component"
import {
  emptyPart,
  itemText,
  listContent,
  listInput,
  listItemsComponent,
  listList,
  listRoot,
} from "./internal/lists-parts.tsx"
import { createMixins, createParts, type PartProps } from "./primitive.tsx"

/**
 * The autocomplete, the Remix way: `autocomplete.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const autocomplete = createMixins(autocompletePrimitive)

const parts = createParts(autocomplete, {
  label: "label",
  trigger: "button",
  clear: "button",
  item: "div",
  "item-icon": "span",
  group: "div",
  "group-label": "div",
  separator: "div",
  status: "div",
  arrow: "div",
})

type Children<State> = RemixNode | ((state: State) => RemixNode)
type Component<Props> = (handle: Handle<Props>) => () => RemixNode

/** Names the autocomplete, pointing at its input. @stable */
export const AutocompleteLabel = parts.Label
/** A button that opens the suggestions. @stable */
export const AutocompleteTrigger = parts.Trigger
/** Clears the input. @stable */
export const AutocompleteClear = parts.Clear
/** A suggestion. @stable */
export const AutocompleteItem = parts.Item
/** A suggestion's icon. @stable */
export const AutocompleteItemIcon = parts.ItemIcon
/** Suggestions that belong together. @stable */
export const AutocompleteGroup = parts.Group
/** A group's name. @stable */
export const AutocompleteGroupLabel = parts.GroupLabel
/** A line between suggestions or groups. @stable */
export const AutocompleteSeparator = parts.Separator
/** Announces loading and results to screen readers. @stable */
export const AutocompleteStatus = parts.Status
/** An arrow that points at the input. @stable */
export const AutocompleteArrow = parts.Arrow

/** Renders `items` data as suggestions, groups and separators. @stable */
export const AutocompleteItems = listItemsComponent(
  autocompletePrimitive,
  "AutocompleteItems",
  {
    Item: AutocompleteItem,
    Group: AutocompleteGroup,
    GroupLabel: AutocompleteGroupLabel,
    Separator: AutocompleteSeparator,
  },
  String,
) as Component<{ items: readonly unknown[] }>

/** The list of suggestions, rendered from `items` unless given children. @stable */
export const AutocompleteList = listList(autocompletePrimitive, "AutocompleteList", AutocompleteItems) as Component<
  PartProps<"div", AutocompleteContentState>
>

/**
 * The popup with the suggestions, positioned next to the input. It renders
 * where it's written and goes into the browser's top layer as it opens.
 * @stable
 */
export const AutocompleteContent = listContent(
  autocompletePrimitive,
  "AutocompleteContent",
  () => AutocompleteList,
) as Component<AutocompleteContentProps & PartProps<"div", AutocompleteContentState>>

/**
 * A text input that suggests completions as you type. Its value is the text
 * itself, so any text is allowed. The root renders no element. Inside a
 * Field it takes the field's name and disabled state.
 * @stable
 */
export const Autocomplete = listRoot({
  primitive: autocompletePrimitive,
  name: "Autocomplete",
  Content: AutocompleteContent,
  formInputs: false,
}) as Component<AutocompleteOptions & { children?: RemixNode }>

/** The text input. Inside a Field it takes the field's label and description. @stable */
export const AutocompleteInput = listInput(autocompletePrimitive, "AutocompleteInput") as Component<
  PartProps<"input", AutocompleteInputState>
>

/** A suggestion's text, which highlights what matches the input. @stable */
export const AutocompleteItemText = itemText(autocompletePrimitive, "AutocompleteItemText") as Component<
  Omit<PartProps<"span", AutocompleteItemTextState>, "children"> & { children?: Children<AutocompleteItemTextState> }
>

/** Shown while no suggestion matches. @stable */
export const AutocompleteEmpty = emptyPart(autocompletePrimitive, "AutocompleteEmpty") as Component<
  Omit<PartProps<"div", AutocompleteEmptyState>, "children"> & { children?: Children<AutocompleteEmptyState> }
>

export { createAutocompleteController } from "@ui-sdk/core/autocomplete"
export type * from "@ui-sdk/core/autocomplete"

export { dataItems, type DataItem } from "./internal/data-items.ts"
