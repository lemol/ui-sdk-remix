import type { menubar } from "@ui-sdk/core/menubar"
import type { toolbar } from "@ui-sdk/core/toolbar"
import type { Handle } from "remix/component"
import { createContext, type PrimitiveHandle } from "../primitive.tsx"

/** The menubar menus inside it join. A menu clears it for what's inside, so submenus don't join. */
export const MenubarContext = createContext<PrimitiveHandle<typeof menubar> | null>("UiSdkMenubar")

/** The toolbar controls inside it join, for roving focus. */
export const ToolbarContext = createContext<PrimitiveHandle<typeof toolbar> | null>("UiSdkToolbar")

/** Whether the toolbar group around is disabled. */
export const ToolbarGroupContext = createContext<boolean>("UiSdkToolbarGroup")

const scopes = new WeakMap<PrimitiveHandle<any>, Map<boolean, () => unknown>>()

/**
 * The roving scope a control outside the toolbar's own parts, like a Toggle,
 * passes as its `toolbar` option to join the toolbar around it. A getter with
 * a stable identity per toolbar and group state. Read it in render.
 */
export function useToolbarScope(handle: Handle<any, any>): (() => unknown) | undefined {
  const owner = ToolbarContext.get(handle)
  if (!owner) {
    return undefined
  }
  const groupDisabled = !!ToolbarGroupContext.get(handle)
  let byGroup = scopes.get(owner)
  if (!byGroup) {
    scopes.set(owner, (byGroup = new Map()))
  }
  let read = byGroup.get(groupDisabled)
  if (!read) {
    read = () => (owner.api as any).internal.scopeIn(groupDisabled)
    byGroup.set(groupDisabled, read)
  }
  return read
}
