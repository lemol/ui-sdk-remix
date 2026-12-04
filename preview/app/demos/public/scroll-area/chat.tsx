import { clientEntry, type Handle } from "remix/component"
import { Button } from "ui-sdk-remix/button"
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
    <div style={{ display: "grid", justifyItems: "start", gap: "0.75rem" }}>
      <ScrollArea stickToEnd style={{ width: "20rem", height: "12.5rem" }}>
        <ScrollAreaViewport tabIndex={0} aria-label="Messages">
          <ScrollAreaContent style={{ display: "grid", gap: "0.5rem" }}>
            {messages.map((message, index) => (
              <div key={index}>{message}</div>
            ))}
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar>
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
        <ScrollAreaScrollToEnd>↓ New messages</ScrollAreaScrollToEnd>
      </ScrollArea>
      <Button
        action={() => {
          messages.push(replies[next++ % replies.length]!)
          handle.update()
        }}
      >
        Add a message
      </Button>
    </div>
  )
})
