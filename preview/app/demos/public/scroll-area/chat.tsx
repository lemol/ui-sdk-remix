import { clientEntry, type Handle } from "remix/component"
import { button } from "ui-sdk-remix/button"
import { scrollArea } from "ui-sdk-remix/scroll-area"

const replies = ["Sounds good.", "On it.", "Can you share the link?", "Merged!", "Thanks 🙌", "Let's ship it."]

export const ScrollAreaChat = clientEntry(import.meta.url, function ScrollAreaChat(handle: Handle) {
  const messages = ["Morning! The preview app is up.", "Every component has a page now.", "Nice, I'll take a look."]
  let next = 0
  return () => (
    <div style={{ display: "grid", justifyItems: "start", gap: "0.75rem" }}>
      <scrollArea.Context stickToEnd>
        <div style={{ width: "20rem", height: "12.5rem" }} mix={scrollArea.root()}>
          <div tabIndex={0} aria-label="Messages" mix={scrollArea.viewport()}>
            <div style={{ display: "grid", gap: "0.5rem" }} mix={scrollArea.content()}>
              {messages.map((message, index) => (
                <div key={index}>{message}</div>
              ))}
            </div>
          </div>
          <div mix={scrollArea.scrollbar()}>
            <div mix={scrollArea.thumb()} />
          </div>
          <button mix={scrollArea.scrollToEnd()}>↓ New messages</button>
        </div>
      </scrollArea.Context>
      <button.Context
        action={() => {
          messages.push(replies[next++ % replies.length]!)
          handle.update()
        }}
      >
        <button mix={button.root()}>Add a message</button>
      </button.Context>
    </div>
  )
})
