import { describe, expect, test } from "bun:test"
import { createColorScheme, createPreference } from "@ui-sdk/core"
import type { RemixNode } from "remix/component"
import { renderToString } from "remix/component/server"
import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "../../src/carousel.tsx"
import { OverlayHost } from "../../src/overlays.tsx"
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "../../src/pagination.tsx"
import { Preferences, usePreference } from "../../src/preferences.tsx"
import { ScrollArea, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from "../../src/scroll-area.tsx"
import { createToaster, Toast, ToastRegion, ToastTitle } from "../../src/toast.tsx"
import { Waterfall, WaterfallAxis } from "../../src/waterfall.tsx"
import { createCarouselController } from "../../src/carousel.tsx"
import type { Handle } from "remix/component"

const html = (node: RemixNode) => renderToString(node)

/** The opening tag of the first element with this `data-slot`. */
const tag = (markup: string, slot: string) =>
  markup.match(new RegExp(`<[a-z0-9]+ [^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? ""

describe("server rendering of display components", () => {
  test("ToastRegion renders a region with its list, and OverlayHost renders nothing", async () => {
    const markup = await html(<ToastRegion toaster={createToaster()} aria-label="Notes" />)
    expect(tag(markup, "toast-region")).toMatch(/^<section/)
    expect(tag(markup, "toast-list")).toMatch(/^<ol/)
    expect(await html(<OverlayHost />)).toBe("")
  })

  test("toast parts outside a toast say so", async () => {
    expect(html(<Toast />)).rejects.toThrow("Toast must be used inside <Toast>, in a <ToastRegion>.")
    expect(html(<ToastTitle />)).rejects.toThrow("ToastTitle must be used inside <Toast>")
  })

  test("Carousel renders its slides, buttons and indicators", async () => {
    const markup = await html(
      <Carousel aria-label="Slides">
        <CarouselViewport>
          <CarouselContent>
            <CarouselItem>One</CarouselItem>
            <CarouselItem>Two</CarouselItem>
          </CarouselContent>
        </CarouselViewport>
        <CarouselPrevious>Previous</CarouselPrevious>
        <CarouselNext>Next</CarouselNext>
        <CarouselIndicatorGroup>
          <CarouselIndicator page={1} />
        </CarouselIndicatorGroup>
      </Carousel>,
    )
    expect(tag(markup, "carousel")).toContain('aria-roledescription="carousel"')
    const contentId = tag(markup, "carousel-content").match(/id="([^"]+)"/)?.[1]
    expect(tag(markup, "carousel-next")).toContain(`aria-controls="${contentId}"`)
    expect(tag(markup, "carousel-previous")).toContain('aria-disabled="true"')
    expect(markup.match(/aria-roledescription="slide"/g)?.length).toBe(2)
    expect(tag(markup, "carousel-indicator")).toContain('aria-selected="true"')
  })

  test("Carousel buttons outside their carousel render plainly until it's there", async () => {
    const controller = createCarouselController()
    const markup = await html(
      <div>
        <CarouselNext controller={controller}>Next</CarouselNext>
        <CarouselIndicator page={1}>1</CarouselIndicator>
      </div>,
    )
    expect(markup).toContain('<button type="button">Next</button>')
    expect(markup).toContain('<button type="button">1</button>')
  })

  test("ScrollArea renders its viewport and scrollbars", async () => {
    const markup = await html(
      <ScrollArea>
        <ScrollAreaViewport>Content</ScrollAreaViewport>
        <ScrollAreaScrollbar orientation="horizontal">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      </ScrollArea>,
    )
    expect(tag(markup, "scroll-area-viewport")).toContain("overflow:auto")
    expect(tag(markup, "scroll-area-scrollbar")).toContain('data-orientation="horizontal"')
    expect(tag(markup, "scroll-area-thumb")).toContain('data-orientation="horizontal"')
  })

  test("Pagination renders buttons, or links with getHref", async () => {
    const buttons = await html(
      <Pagination pageCount={10} defaultPage={2}>
        <PaginationList>
          <PaginationItem>
            <PaginationPrevious>Previous</PaginationPrevious>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink page={2} />
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext>Next</PaginationNext>
          </PaginationItem>
        </PaginationList>
      </Pagination>,
    )
    expect(tag(buttons, "pagination")).toMatch(/^<nav/)
    expect(tag(buttons, "pagination-link")).toMatch(/^<button[^>]*aria-current="page"/)
    expect(buttons).toContain(">…</span>")

    const links = await html(
      <Pagination pageCount={3} defaultPage={1} getHref={(page: number) => `?page=${page}`}>
        <PaginationLink page={1} />
        <PaginationLink page={2} />
      </Pagination>,
    )
    expect(links).toContain('<a data-slot="pagination-link" href="?page=1" aria-current="page"')
    expect(links).toMatch(/<a data-slot="pagination-link" href="\?page=2"[^>]*>2<\/a>/)
  })

  test("Waterfall renders a row per item, or its own children", async () => {
    const rows = await html(
      <Waterfall
        aria-label="Requests"
        items={[{ value: "page", label: "Page", start: 0, duration: 100, children: [{ value: "dns", label: "DNS", start: 0, duration: 20 }] }]}
      />,
    )
    expect(tag(rows, "waterfall")).toContain('role="treegrid"')
    expect(tag(rows, "waterfall-row")).toContain('aria-level="1"')
    expect(rows).toContain('data-slot="waterfall-indicator"')
    expect(rows).toContain("Page")

    const axis = await html(
      <Waterfall items={[{ value: "a", label: "A", start: 0, duration: 100 }]}>
        <WaterfallAxis />
      </Waterfall>,
    )
    expect(axis).toContain(">0 ms</span>")
    expect(axis).not.toContain('data-slot="waterfall-row"')
  })

  test("Preferences renders defaults, its script with the nonce, and usePreference reads defaults", async () => {
    const density = createPreference({ values: ["compact", "comfy"], defaultValue: "comfy", attribute: "data-density" })
    function Value(handle: Handle) {
      const value = usePreference(handle, density)
      return () => <span>{value().value}</span>
    }
    const markup = await html(
      <Preferences preferences={[density, createColorScheme()]} nonce="abc">
        <Value />
      </Preferences>,
    )
    const root = tag(markup, "preferences")
    expect(root).toContain('data-density="comfy"')
    expect(root).toContain('data-color-scheme="system"')
    expect(root).toContain("display:contents")
    expect(markup).toMatch(/<script nonce="abc">\(function/)
    expect(markup).toContain("<span>comfy</span>")
  })
})
