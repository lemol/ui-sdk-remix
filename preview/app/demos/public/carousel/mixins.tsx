import { clientEntry, css, type Handle } from "remix/component"
import { carousel } from "ui-sdk-remix/carousel"

const books = [
  { title: "The Left Hand of Darkness", author: "Ursula K. Le Guin" },
  { title: "Things Fall Apart", author: "Chinua Achebe" },
  { title: "Mayombe", author: "Pepetela" },
  { title: "Kindred", author: "Octavia E. Butler" },
  { title: "Beloved", author: "Toni Morrison" },
  { title: "Invisible Cities", author: "Italo Calvino" },
]

const header = css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" })
// Two slides a page: each takes half the track, less half the gap between them.
const slide = css({ flexBasis: "calc(50% - var(--ui-spacing) * 2)" })
const card = css({
  height: "100%",
  display: "grid",
  alignContent: "space-between",
  gap: "1rem",
  padding: "1rem",
  border: "1px solid var(--ui-border)",
  borderRadius: "var(--ui-radius)",
  "& p": { margin: 0 },
})
const step = css({ "&[aria-disabled=true], &[data-disabled]": { opacity: 0.4 } })

/** "Page 2 of 3", read from the nearest carousel. Pages are counted once the slides are measured. */
function PageText(handle: Handle) {
  return () => {
    const { page, pageCount } = carousel.read(handle).slotState("indicator-group")
    return pageCount ? `Page ${page} of ${pageCount}` : "Reading list"
  }
}

/** A dot per page, read from the nearest carousel. */
function Dots(handle: Handle) {
  return () => {
    const { pageCount } = carousel.read(handle).slotState("indicator-group")
    return Array.from({ length: pageCount ?? 0 }, (_, index) => (
      <button key={index} mix={carousel.indicator({ page: index + 1 })} aria-label={`Page ${index + 1}`} />
    ))
  }
}

export const CarouselMixins = clientEntry(import.meta.url, function CarouselMixins(handle: Handle) {
  let last = "none yet"

  return () => (
    <carousel.Context slidesPerPage={2}>
      <section
        aria-label="Reading list"
        style={{ display: "flex", flexDirection: "column", alignItems: "stretch", gap: "0.75rem", width: "min(100%, 30rem)" }}
        mix={[
          carousel.root(),
          carousel.onPageChange((event) => {
            last = `page ${event.value}, by ${event.reason}`
            handle.update()
          }),
        ]}
      >
        <div mix={header}>
          <strong aria-live="polite">
            <PageText />
          </strong>
          <div style={{ display: "flex", gap: "0.25rem" }}>
            <button mix={[step, carousel.previous()]} aria-label="Previous books" />
            <button mix={[step, carousel.next()]} aria-label="Next books" />
          </div>
        </div>
        <div mix={carousel.viewport()}>
          <div mix={carousel.content()}>
            {books.map((book, index) => (
              <article key={book.title} mix={[slide, carousel.item()]} aria-label={`${index + 1} of ${books.length}`}>
                <div mix={card}>
                  <p>
                    <strong>{book.title}</strong>
                  </p>
                  <p>
                    <small>{book.author}</small>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div mix={carousel.indicatorGroup()}>
          <Dots />
        </div>
        <p style={{ margin: 0 }}>
          <small>Last change: {last}</small>
        </p>
      </section>
    </carousel.Context>
  )
})
