import { clientEntry, css, on, type Handle } from "remix/component"
import { createTokenInputController, tokenInput, toText, type TokenInputValue } from "ui-sdk-remix/token-input"

const variables = [
  { value: "first_name", label: "First name" },
  { value: "company", label: "Company" },
  { value: "plan", label: "Plan" },
]

// Without renderToken, which only the component has, core writes each token
// into its host as plain text. This draws the host as a chip, like web.css's tokens.
const editor = css({
  "& [data-slot=token-input-host][data-token-type=variable]": {
    padding: "1px 0.375rem",
    border: "1px solid var(--ui-input)",
    borderRadius: "calc(var(--ui-radius) / 2)",
    background: "var(--ui-muted)",
    fontSize: "calc(var(--ui-font-size) - 0.0625rem)",
    whiteSpace: "nowrap",
  },
})
const toolbar = css({ display: "flex", flexWrap: "wrap", gap: "0.375rem", marginBlockEnd: "0.5rem" })

export const TokenInputMixins = clientEntry(import.meta.url, function TokenInputMixins(handle: Handle) {
  const template = createTokenInputController()
  let value: TokenInputValue = [
    "Hi ",
    { type: "variable", value: "first_name", label: "First name" },
    ", welcome to the team at ",
    { type: "variable", value: "company", label: "Company" },
    "!",
  ]

  return () => (
    <form style={{ width: "min(100%, 30rem)" }}>
      <tokenInput.Context name="template" controller={template} defaultValue={value}>
        <div
          mix={[
            tokenInput.root(),
            tokenInput.onValueChange((event) => {
              value = event.value
              handle.update()
            }),
          ]}
        >
          <div mix={toolbar} role="group" aria-label="Insert a variable">
            {variables.map((variable) => (
              <button
                key={variable.value}
                type="button"
                mix={[
                  // Keeps the caret in the editor, where the variable goes.
                  on("pointerdown", (event) => event.preventDefault()),
                  on("click", () => {
                    template.insert({ type: "variable", ...variable })
                  }),
                ]}
              >
                + {variable.label}
              </button>
            ))}
          </div>
          <div
            mix={[editor, tokenInput.editor({ placeholder: "Write the welcome email…" })]}
            aria-label="Email template"
          />
          <textarea mix={tokenInput.formInput()} />
        </div>
      </tokenInput.Context>
      <p>
        Submits: <code>{toText(value)}</code>
      </p>
    </form>
  )
})
