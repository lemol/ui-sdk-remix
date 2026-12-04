import { toggle as togglePrimitive, toggleGroup as toggleGroupPrimitive } from "@ui-sdk/core/toggle"
import type { Handle } from "remix/component"
import { useToolbarScope } from "./internal/menus-context.ts"
import { createMixins, createParts, nearest, type PrimitiveHandle } from "./primitive.tsx"

/**
 * The toggle, the Remix way: `toggle.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const toggle = createMixins(togglePrimitive)

/**
 * The toggle group, the Remix way: `toggleGroup.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const toggleGroup = createMixins(toggleGroupPrimitive)

const parts = createParts(toggle, { root: "button", icon: "span" })
const groupParts = createParts(toggleGroup, { group: "div" })

type ToggleProps = Parameters<typeof parts.Root>[0]["props"]

/**
 * A button that stays pressed. Inside a `ToggleGroup`, its `value` joins the
 * group's, which decides whether it's pressed. Inside a Toolbar, it joins
 * the toolbar's arrow-key focus.
 * @stable
 */
export function Toggle(handle: Handle<ToggleProps>) {
  const groups = new WeakMap<PrimitiveHandle<typeof toggleGroupPrimitive>, () => unknown>()
  return () => {
    const group = nearest(handle, toggleGroupPrimitive)
    let read: (() => unknown) | undefined
    if (group) {
      read = groups.get(group)
      if (!read) {
        groups.set(group, (read = () => group.api))
      }
    }
    return <parts.Root {...handle.props} group={read as never} toolbar={useToolbarScope(handle) as never} />
  }
}

/** An icon inside a toggle. @stable */
export const ToggleIcon = parts.Icon

type ToggleGroupProps = Parameters<typeof groupParts.Root>[0]["props"] &
  Parameters<typeof groupParts.Group>[0]["props"]

/**
 * Toggles that share one value: one pressed at a time, or several with
 * `multiple`, moved between with the arrow keys.
 * @stable
 */
export function ToggleGroup(handle: Handle<ToggleGroupProps>) {
  return () => {
    const { value, defaultValue, onValueChange, multiple, deselectable, disabled, orientation, loop, controller, debug, ...props } =
      handle.props
    return (
      <groupParts.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        multiple={multiple}
        deselectable={deselectable}
        disabled={disabled}
        orientation={orientation}
        loop={loop}
        controller={controller}
        debug={debug}
        toolbar={useToolbarScope(handle) as never}
      >
        <groupParts.Group {...props} />
      </groupParts.Root>
    )
  }
}

export { createToggleController, createToggleGroupController } from "@ui-sdk/core/toggle"
export type * from "@ui-sdk/core/toggle"
