import { clientEntry, type Handle } from "remix/component"
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "ui-sdk-remix/pagination"

const total = 194
const pageSize = 10

export const PaginationDemo = clientEntry(import.meta.url, function PaginationDemo(handle: Handle) {
  let page = 5

  return () => {
    const first = (page - 1) * pageSize + 1
    const last = Math.min(page * pageSize, total)
    return (
      <div class="pagination-demo">
        <p class="pagination-summary" aria-live="polite">
          Showing {first}–{last} of {total} results
        </p>
        <Pagination
          class="pagination"
          aria-label="Results pages"
          total={total}
          pageSize={pageSize}
          page={page}
          onPageChange={(next) => {
            page = next
            handle.update()
          }}
        >
          {(state) => (
            <PaginationList class="pagination-list">
              <PaginationItem>
                <PaginationPrevious class="pagination-button pagination-step">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="m10 4-4 4 4 4" fill="none" stroke="currentColor" stroke-width="1.5" />
                  </svg>
                  Previous
                </PaginationPrevious>
              </PaginationItem>
              {state.items.map((item) => (
                <PaginationItem key={String(item)}>
                  {typeof item === "number" ? (
                    <PaginationLink class="pagination-button" page={item} />
                  ) : (
                    <PaginationEllipsis class="pagination-ellipsis" />
                  )}
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext class="pagination-button pagination-step">
                  Next
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="m6 4 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" />
                  </svg>
                </PaginationNext>
              </PaginationItem>
            </PaginationList>
          )}
        </Pagination>
      </div>
    )
  }
})
