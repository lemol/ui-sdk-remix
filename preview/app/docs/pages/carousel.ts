import { CarouselAutoplay } from "../../demos/public/carousel/autoplay.tsx"
import { CarouselDemo } from "../../demos/public/carousel/basic.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "carousel/carousel.css",
  examples: [
    {
      title: "Basic",
      description: inline(
        "Swipe, drag, or use the buttons and indicators. The viewport scrolls natively with scroll snapping; `loop` wraps from the last slide to the first.",
      ),
      component: CarouselDemo,
      file: "carousel/basic.tsx",
    },
    {
      title: "Autoplay, several per page",
      description: inline(
        "`slidesPerPage=\"auto\"` fits as many cards as there's room for, and `defaultPlaying` turns the pages every `interval`. It pauses under the mouse, and stops when keyboard focus moves in.",
      ),
      component: CarouselAutoplay,
      file: "carousel/autoplay.tsx",
    },
  ],
  composition: `<Carousel>
  <CarouselViewport>
    <CarouselContent>
      <CarouselItem />
    </CarouselContent>
  </CarouselViewport>
  <CarouselPrevious />
  <CarouselNext />
  <CarouselPlayToggle />
  <CarouselIndicatorGroup>
    <CarouselIndicator page={1} />
  </CarouselIndicatorGroup>
</Carousel>`,
  keyboard: [
    ["ArrowLeft ArrowRight", "On an indicator, moves to the previous or next page."],
    ["Home End", "On an indicator, moves to the first or last page."],
    ["Tab", "Moves focus into the current slide's content and to the controls."],
  ],
})
