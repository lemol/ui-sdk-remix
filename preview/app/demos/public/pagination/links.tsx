import { clientEntry, type Handle } from "remix/component"
import { Pagination, PaginationFirst, PaginationItem, PaginationLast, PaginationLink, PaginationList } from "ui-sdk-remix/pagination"

const pageCount = 8
const pageFromHash = () => Number(location.hash.match(/^#chapter-(\d+)$/)?.[1] ?? 1)

// With getHref, the pages are links. Here they point at the URL's fragment,
// and the page follows it, so Back and Forward page too.
export const PaginationLinks = clientEntry(import.meta.url, function PaginationLinks(handle: Handle) {
  let page = 1
  handle.queueTask(() => {
    const follow = () => {
      page = pageFromHash()
      handle.update()
    }
    follow()
    window.addEventListener("hashchange", follow, { signal: handle.signal })
  })

  return () => (
    <div class="pagination-demo">
      <Pagination class="pagination" aria-label="Chapters" pageCount={pageCount} page={page} getHref={(n) => `#chapter-${n}`}>
        <PaginationList class="pagination-list">
          <PaginationItem>
            <PaginationFirst class="pagination-button" aria-label="First chapter">
              «
            </PaginationFirst>
          </PaginationItem>
          {Array.from({ length: pageCount }, (_, index) => (
            <PaginationItem key={index}>
              <PaginationLink class="pagination-button" page={index + 1} />
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationLast class="pagination-button" aria-label="Last chapter">
              »
            </PaginationLast>
          </PaginationItem>
        </PaginationList>
      </Pagination>
      <p class="pagination-summary">Reading chapter {page}</p>
    </div>
  )
})
