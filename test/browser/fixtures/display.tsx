import { createPreference } from "@ui-sdk/core"
import { confirm } from "@ui-sdk/core/dialog"
import { on, type Handle } from "remix/component"
import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "../../../src/carousel.tsx"
import { OverlayHost } from "../../../src/overlays.tsx"
import {
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "../../../src/pagination.tsx"
import { Preferences, usePreference } from "../../../src/preferences.tsx"
import { ScrollArea, ScrollAreaContent, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from "../../../src/scroll-area.tsx"
import { createToaster, toast, ToastRegion } from "../../../src/toast.tsx"
import { Waterfall, WaterfallAxis } from "../../../src/waterfall.tsx"
import { log, mount } from "./mount.tsx"

const notes = createToaster()

const density = createPreference({
  values: ["compact", "comfy"],
  defaultValue: "comfy",
  attribute: "data-density",
})

function DensityValue(handle: Handle) {
  const value = usePreference(handle, density)
  return () => <output data-testid="density-value">{value().value}</output>
}

function Paged(handle: Handle) {
  let page = 1
  return () => (
    <section data-testid="pagination">
      <output>{page}</output>
      <Pagination
        pageCount={5}
        page={page}
        onPageChange={(next) => {
          page = next
          handle.update()
        }}
      >
        <PaginationList>
          <PaginationItem>
            <PaginationPrevious>Previous</PaginationPrevious>
          </PaginationItem>
          {[1, 2, 3, 4, 5].map((number) => (
            <PaginationItem key={number}>
              <PaginationLink page={number} />
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext>Next</PaginationNext>
          </PaginationItem>
        </PaginationList>
      </Pagination>
    </section>
  )
}

function App() {
  return () => (
    <main>
      <section data-testid="toasts">
        <button
          data-testid="add-toast"
          mix={on("click", () => {
            notes("Saved", {
              description: "Your note is safe.",
              duration: 60_000,
              action: { label: "Undo", onAction: () => log("undo") },
              cancel: { label: "Dismiss" },
            })
          })}
        >
          Add toast
        </button>
        <ToastRegion toaster={notes} aria-label="Notes" />
      </section>

      <section data-testid="overlays">
        <button
          data-testid="ask"
          mix={on("click", async () => {
            log(`confirm:${await confirm({ title: "Delete the file?", confirmLabel: "Delete" })}`)
          })}
        >
          Ask
        </button>
        <button data-testid="shared-toast" mix={on("click", () => void toast("From the host", { duration: 60_000 }))}>
          Shared toast
        </button>
        <OverlayHost toast={{ "aria-label": "Hosted" }} />
      </section>

      <section data-testid="carousel">
        <Carousel aria-label="Slides" onPageChange={(page) => log(`page:${page}`)}>
          <CarouselViewport style="width:200px">
            <CarouselContent>
              <CarouselItem style="width:200px;height:50px">One</CarouselItem>
              <CarouselItem style="width:200px;height:50px">Two</CarouselItem>
              <CarouselItem style="width:200px;height:50px">Three</CarouselItem>
            </CarouselContent>
          </CarouselViewport>
          <CarouselPrevious>Previous slide</CarouselPrevious>
          <CarouselNext>Next slide</CarouselNext>
          <CarouselIndicatorGroup>
            <CarouselIndicator page={1} aria-label="Slide 1" />
            <CarouselIndicator page={2} aria-label="Slide 2" />
            <CarouselIndicator page={3} aria-label="Slide 3" />
          </CarouselIndicatorGroup>
        </Carousel>
      </section>

      <section data-testid="scroll-area">
        <ScrollArea style="width:150px">
          <ScrollAreaViewport style="height:100px">
            <ScrollAreaContent>
              <div style="height:600px">Tall content</div>
            </ScrollAreaContent>
          </ScrollAreaViewport>
          <ScrollAreaScrollbar>
            <ScrollAreaThumb />
          </ScrollAreaScrollbar>
        </ScrollArea>
      </section>

      <Paged />

      <section data-testid="waterfall">
        <Waterfall
          aria-label="Requests"
          items={[
            {
              value: "page",
              label: "Page",
              start: 0,
              duration: 100,
              children: [{ value: "dns", label: "DNS", start: 0, duration: 20 }],
            },
            { value: "image", label: "Image", start: 50, duration: 50 },
          ]}
        />
        <Waterfall
          aria-label="Timeline"
          items={[{ value: "only", label: "Only", start: 0, duration: 10 }]}
        >
          <WaterfallAxis />
        </Waterfall>
      </section>

      <section data-testid="preferences">
        <Preferences preferences={[density]}>
          <DensityValue />
          <button data-testid="compact" mix={on("click", () => void density.set("compact"))}>
            Compact
          </button>
        </Preferences>
      </section>
    </main>
  )
}

mount(<App />)
