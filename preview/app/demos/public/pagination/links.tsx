import { clientEntry, type Handle } from "remix/component"
import { pagination } from "ui-sdk-remix/pagination"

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
    <div>
      <pagination.Context pageCount={pageCount} page={page} getHref={(n) => `#chapter-${n}`}>
        <nav aria-label="Chapters" mix={pagination.root()}>
          <ul mix={pagination.list()}>
            <li mix={pagination.item()}>
              <a aria-label="First chapter" mix={pagination.first()}>
                «
              </a>
            </li>
            {Array.from({ length: pageCount }, (_, index) => (
              <li key={index} mix={pagination.item()}>
                <a mix={pagination.link({ page: index + 1 })}>{index + 1}</a>
              </li>
            ))}
            <li mix={pagination.item()}>
              <a aria-label="Last chapter" mix={pagination.last()}>
                »
              </a>
            </li>
          </ul>
        </nav>
      </pagination.Context>
      <p>Reading chapter {page}</p>
    </div>
  )
})
