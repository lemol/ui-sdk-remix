import { clientEntry } from "remix/component"
import { button } from "ui-sdk-remix/button"

export const ButtonVariants = clientEntry(import.meta.url, function ButtonVariants() {
  // Each button is its own instance: a `button.Context` around the element it makes a button.
  return () => (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.5rem" }}>
      <button.Context>
        <button data-variant="solid" mix={button.root()}>
          Publish
        </button>
      </button.Context>
      <button.Context>
        <button mix={button.root()}>Preview</button>
      </button.Context>
      <button.Context>
        <button mix={button.root()}>Cancel</button>
      </button.Context>
      <button.Context>
        <button data-variant="destructive" mix={button.root()}>
          Delete
        </button>
      </button.Context>
      <button.Context disabled focusableWhenDisabled>
        <button title="Fill in the title first" mix={button.root()}>
          Disabled, still focusable
        </button>
      </button.Context>
    </div>
  )
})
