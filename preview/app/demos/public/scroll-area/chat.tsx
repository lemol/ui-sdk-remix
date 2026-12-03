import { clientEntry, on, type Handle } from "remix/component"
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaScrollToEnd,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "ui-sdk-remix/scroll-area"

const replies = ["Sounds good.", "On it.", "Can you share the link?", "Merged!", "Thanks 🙌", "Let's ship it."]

export const ScrollAreaChat = clientEntry(import.meta.url, function ScrollAreaChat(handle: Handle) {
  const messages = ["Morning! The preview app is up.", "Every component has a page now.", "Nice, I'll take a look."]
  let next = 0
  return () => (
    <div class="scroll-area-chat">
      <ScrollArea class="scroll-area" stickToEnd>
        <ScrollAreaViewport class="scroll-area-viewport" tabIndex={0} aria-label="Messages">
          <ScrollAreaContent class="scroll-area-content scroll-area-messages">
            {messages.map((message, index) => (
              <p key={index} class="scroll-area-message" data-own={index % 2 ? "" : undefined}>
                {message}
              </p>
            ))}
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar class="scroll-area-scrollbar">
          <ScrollAreaThumb class="scroll-area-thumb" />
        </ScrollAreaScrollbar>
        <ScrollAreaScrollToEnd class="scroll-area-to-end">↓ New messages</ScrollAreaScrollToEnd>
      </ScrollArea>
      <button
        type="button"
        class="scroll-area-send"
        mix={on("click", () => {
          messages.push(replies[next++ % replies.length]!)
          handle.update()
        })}
      >
        Add a message
      </button>
    </div>
  )
})
