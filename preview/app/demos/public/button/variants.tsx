import { clientEntry } from "remix/component"
import { Button } from "ui-sdk-remix/button"

export const ButtonVariants = clientEntry(import.meta.url, function ButtonVariants() {
  return () => (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.5rem" }}>
      <Button data-variant="solid">Publish</Button>
      <Button>Preview</Button>
      <Button>Cancel</Button>
      <Button data-variant="destructive">Delete</Button>
      <Button disabled focusableWhenDisabled title="Fill in the title first">
        Disabled, still focusable
      </Button>
    </div>
  )
})
