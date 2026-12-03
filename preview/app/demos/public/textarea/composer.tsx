import { clientEntry, type Handle } from "remix/component"
import { Textarea } from "ui-sdk-remix/textarea"

export const TextareaComposer = clientEntry(import.meta.url, function TextareaComposer(handle: Handle) {
  const messages = ["Is the deploy done?"]
  let draft = ""
  return () => (
    <div class="textarea-chat">
      <ul class="textarea-messages" aria-label="Messages">
        {messages.map((message, index) => (
          <li key={index} class="textarea-message">
            {message}
          </li>
        ))}
      </ul>
      <Textarea
        class="textarea textarea-composer"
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
