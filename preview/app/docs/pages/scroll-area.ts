import { ScrollAreaMixins } from "../../demos/public/scroll-area/mixins.tsx"
import { ScrollAreaDemo } from "../../demos/public/scroll-area/basic.tsx"
import { ScrollAreaChat } from "../../demos/public/scroll-area/chat.tsx"
import { ScrollAreaHorizontal } from "../../demos/public/scroll-area/horizontal.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "scroll-area/scroll-area.css",
  examples: [
    {
      title: "Basic",
      description: inline(
        "The element made `scrollArea.viewport()` scrolls natively, so wheel, touch, keys and find in page all work; the `scrollArea.scrollbar()` around its `scrollArea.thumb()` is drawn on top. `data-at-y-start` and `data-at-y-end` on the root say when it's at either end, for edge shadows in your styles.",
      ),
      component: ScrollAreaDemo,
      file: "scroll-area/basic.tsx",
    },
    {
      title: "Horizontal",
      description: inline(
        "A `scrollArea.scrollbar({ orientation: \"horizontal\" })`, with a thumb of the same orientation, follows the viewport's sideways scroll.",
      ),
      component: ScrollAreaHorizontal,
      file: "scroll-area/horizontal.tsx",
    },
    {
      title: "Follow the end",
      description: inline(
        "With `stickToEnd` on `scrollArea.Context`, new messages keep the view at the bottom, unless you've scrolled up. Then the button made `scrollArea.scrollToEnd()` shows, and takes you back.",
      ),
      component: ScrollAreaChat,
      file: "scroll-area/chat.tsx",
    },
    {
      title: "Two scrollbars",
      description:
        "A table of build times in a scroll area with `type=\"always\"`, and two scrollbars, each a `scrollArea.scrollbar({ orientation, id })` around its `scrollArea.thumb()`, with a `scrollArea.corner()` where they meet. A reader shows `atStart` and `atEnd` from `scrollArea.read()`, and its button calls a controller's `scrollToStart()`.",
      component: ScrollAreaMixins,
      file: "scroll-area/mixins.tsx",
    },
  ],
  composition: `<ScrollArea>
  <ScrollAreaViewport>
    <ScrollAreaContent />
  </ScrollAreaViewport>
  <ScrollAreaScrollbar>
    <ScrollAreaThumb />
  </ScrollAreaScrollbar>
  <ScrollAreaScrollToEnd />
</ScrollArea>`,
})
