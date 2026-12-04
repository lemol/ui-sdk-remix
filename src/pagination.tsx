import { pagination as paginationPrimitive } from "@ui-sdk/core/pagination"
import type { Handle, RemixNode } from "remix/component"
import { createMixins, createParts, nearest, PartView, type PartProps } from "./primitive.tsx"

/**
 * The pagination, the Remix way: `pagination.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below are made from it. @stable
 */
export const pagination = createMixins(paginationPrimitive)

const parts = createParts(pagination, {
  root: "nav",
  list: "ul",
  item: "li",
  ellipsis: "span",
})

/** Links render as `<a>` when the pagination has `getHref`, and as buttons otherwise. */
function tagOf(handle: Handle<any, any>): "a" | "button" {
  const owner = nearest(handle, paginationPrimitive)
  if (!owner) {
    throw new Error("Pagination parts must be used inside <Pagination>.")
  }
  owner.sync()
  return (owner.instance.get() as { getHref?: unknown }).getHref ? "a" : "button"
}

function render(handle: Handle<any, any>, view: PartView, slotProps: object, props: Record<string, unknown>) {
  const tag = tagOf(handle)
  return view.render(nearest(handle, paginationPrimitive)!, slotProps, props, tag)
}

/**
 * Navigation between pages, as links when given `getHref` or as buttons
 * that call `onPageChange`.
 * @stable
 */
export const Pagination = parts.Root
/** The list of page items. @stable */
export const PaginationList = parts.List
/** An item in the list. @stable */
export const PaginationItem = parts.Item

type StepProps = PartProps<"button"> & PartProps<"a">

/** A link to its `page`, the current page marked with `aria-current`. Its children default to the number. @stable */
export function PaginationLink(handle: Handle<StepProps & { page: number }>) {
  const view = new PartView(handle, "link")
  return () => {
    const { page, children = page as RemixNode, ...props } = handle.props as Record<string, any>
    return render(handle, view, { page, id: String(page) }, { ...props, children })
  }
}

function step(slot: "previous" | "next" | "first" | "last", name: string) {
  function Step(handle: Handle<StepProps>) {
    const view = new PartView(handle, slot)
    return () => render(handle, view, {}, handle.props as Record<string, unknown>)
  }
  Object.defineProperty(Step, "name", { value: name })
  return Step
}

/** Goes to the previous page. @stable */
export const PaginationPrevious = step("previous", "PaginationPrevious")
/** Goes to the next page. @stable */
export const PaginationNext = step("next", "PaginationNext")
/** Goes to the first page. @stable */
export const PaginationFirst = step("first", "PaginationFirst")
/** Goes to the last page. @stable */
export const PaginationLast = step("last", "PaginationLast")

/** Stands for the pages left out, `…` unless given children. @stable */
export function PaginationEllipsis(handle: Handle<Parameters<typeof parts.Ellipsis>[0]["props"]>) {
  return () => <parts.Ellipsis {...handle.props}>{handle.props.children ?? "…"}</parts.Ellipsis>
}

export { createPaginationController, paginationRange } from "@ui-sdk/core/pagination"
export type * from "@ui-sdk/core/pagination"
