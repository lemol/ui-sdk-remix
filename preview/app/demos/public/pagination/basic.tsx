import { clientEntry, type Handle } from "remix/component"
import { pagination } from "ui-sdk-remix/pagination"

const total = 194
const pageSize = 10

/** The page buttons and ellipses to show, read from the nearest pagination. */
function Pages(handle: Handle) {
  return () =>
    pagination.read(handle).slotState("list").items.map((item, index) => (
      <li key={String(item) + index} mix={pagination.item()}>
        {typeof item === "number" ? (
          <button mix={pagination.link({ page: item })}>{item}</button>
        ) : (
          <span mix={pagination.ellipsis()}>…</span>
        )}
      </li>
    ))
}

export const PaginationDemo = clientEntry(import.meta.url, function PaginationDemo(handle: Handle) {
  let page = 5

  return () => {
    const first = (page - 1) * pageSize + 1
    const last = Math.min(page * pageSize, total)
    return (
      <div>
        <p aria-live="polite">
          Showing {first}–{last} of {total} results
        </p>
        <pagination.Context
          total={total}
          pageSize={pageSize}
          page={page}
          onPageChange={(next) => {
            page = next
            handle.update()
          }}
        >
          <nav aria-label="Results pages" mix={pagination.root()}>
            <ul mix={pagination.list()}>
              <li mix={pagination.item()}>
                <button mix={pagination.previous()}>
                  <span data-slot="visually-hidden">Previous</span>
                </button>
              </li>
              <Pages />
              <li mix={pagination.item()}>
                <button mix={pagination.next()}>
                  <span data-slot="visually-hidden">Next</span>
                </button>
              </li>
            </ul>
          </nav>
        </pagination.Context>
      </div>
    )
  }
})
