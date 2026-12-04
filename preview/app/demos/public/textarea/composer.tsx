import { clientEntry, type Handle } from "remix/component"
import { Textarea } from "ui-sdk-remix/textarea"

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
      <Textarea
        aria-label="Message"
        placeholder="Write a message. Enter sends, Shift+Enter adds a line."
        autoResize
        submitShortcut="enter"
        value={draft}
        onValueChange={(next) => {
          draft = next
          handle.update()
        }}
        onSubmit={(value) => {
          if (!value.trim()) return
          messages.push(value.trim())
          draft = ""
          handle.update()
        }}
      />
    </div>
  )
})
