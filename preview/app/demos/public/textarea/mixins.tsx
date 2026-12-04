import { clientEntry, css, type Handle } from "remix/component"
import { textarea } from "ui-sdk-remix/textarea"

const limit = 160

const count = css({
  margin: 0,
  fontSize: "0.875em",
  "&[data-over]": { color: "var(--ui-destructive)" },
})

export const TextareaMixins = clientEntry(import.meta.url, function TextareaMixins(handle: Handle) {
  let length = "Ships worldwide.".length

  return () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", width: "min(100%, 24rem)" }}>
      <label for="textarea-mixins-bio">Shop bio</label>
      <textarea.Context autoResize>
        <textarea
          id="textarea-mixins-bio"
          name="bio"
          defaultValue="Ships worldwide."
          rows={2}
          aria-describedby="textarea-mixins-count"
          mix={[
            textarea.root(),
            textarea.onValueChange((event) => {
              length = event.value.length
              handle.update()
            }),
          ]}
        />
      </textarea.Context>
      <p id="textarea-mixins-count" mix={count} data-over={length > limit ? "" : undefined}>
        {length}/{limit} characters
      </p>
    </div>
  )
})
