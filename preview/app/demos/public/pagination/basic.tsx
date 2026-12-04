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
      <div>
        <p aria-live="polite">
          Showing {first}–{last} of {total} results
        </p>
        <Pagination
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
            <PaginationList>
              <PaginationItem>
                <PaginationPrevious>
                  <span data-slot="visually-hidden">Previous</span>
                </PaginationPrevious>
              </PaginationItem>
              {state.items.map((item) => (
                <PaginationItem key={String(item)}>
                  {typeof item === "number" ? (
                    <PaginationLink page={item} />
                  ) : (
                    <PaginationEllipsis />
                  )}
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext>
                  <span data-slot="visually-hidden">Next</span>
                </PaginationNext>
              </PaginationItem>
            </PaginationList>
          )}
        </Pagination>
      </div>
    )
  }
})
