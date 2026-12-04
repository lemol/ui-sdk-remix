import { clientEntry, type Handle } from "remix/component"
import { textarea } from "ui-sdk-remix/textarea"

export const TextareaComposer = clientEntry(import.meta.url, function TextareaComposer(handle: Handle) {
  const messages = ["Is the deploy done?"]
  let draft = ""
  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "min(100%, 24rem)" }}>
      <ul aria-label="Messages" style={{ margin: 0, paddingInlineStart: "1.25rem" }}>
        {messages.map((message, index) => (
          <li key={index}>{message}</li>
        ))}
      </ul>
      <textarea.Context
        value={draft}
        autoResize
        submitShortcut="enter"
        // `onSubmit` stays a callback: it isn't a change, so there's no event for it.
        onSubmit={(value) => {
          if (!value.trim()) return
          messages.push(value.trim())
          draft = ""
          handle.update()
        }}
      >
        <textarea
          aria-label="Message"
          placeholder="Write a message. Enter sends, Shift+Enter adds a line."
          value={draft}
          mix={[
            textarea.root(),
            textarea.onValueChange((event) => {
              draft = event.value
              handle.update()
            }),
          ]}
        />
      </textarea.Context>
    </div>
  )
})
