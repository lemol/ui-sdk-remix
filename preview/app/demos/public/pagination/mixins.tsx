import { clientEntry, css, type Handle } from "remix/component"
import { pagination } from "ui-sdk-remix/pagination"

/** First and last have no style of their own in core's stylesheet: a quiet square button. */
const edge = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "2rem",
  height: "2rem",
  border: 0,
  borderRadius: "var(--ui-radius)",
  background: "transparent",
  color: "inherit",
  "&:hover:not(:disabled)": { background: "var(--ui-muted)" },
  "&:disabled": { opacity: 0.5 },
})

/** The page buttons, read from the nearest pagination: numbers and ellipses. */
function Pages(handle: Handle) {
  return () =>
    pagination.read(handle).slotState("list").items.map((item, index) => (
      <li key={`${item}-${index}`} mix={pagination.item()}>
        {typeof item === "number" ? (
          <button mix={pagination.link({ page: item })}>{item}</button>
        ) : (
          <span mix={pagination.ellipsis()}>…</span>
        )}
      </li>
    ))
}

export const PaginationMixins = clientEntry(import.meta.url, function PaginationMixins(handle: Handle) {
  let last = "None yet"

  return () => (
    <pagination.Context defaultPage={7} pageCount={20} siblings={1}>
      <nav
        aria-label="Invoices"
        mix={[
          pagination.root(),
          pagination.onPageChange((event) => {
            last = `page ${event.value}, by ${event.reason}`
            handle.update()
          }),
        ]}
      >
        <ul mix={pagination.list()}>
          <li mix={pagination.item()}>
            <button mix={[edge, pagination.first()]} aria-label="First page">
              «
            </button>
          </li>
          <li mix={pagination.item()}>
            <button mix={pagination.previous()} aria-label="Previous page" />
          </li>
          <Pages />
          <li mix={pagination.item()}>
            <button mix={pagination.next()} aria-label="Next page" />
          </li>
          <li mix={pagination.item()}>
            <button mix={[edge, pagination.last()]} aria-label="Last page">
              »
            </button>
          </li>
        </ul>
        <p>
          <small>Last change: {last}</small>
        </p>
      </nav>
    </pagination.Context>
  )
})
