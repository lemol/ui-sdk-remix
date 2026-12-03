import { clientEntry } from "remix/component"
import { Button } from "ui-sdk-remix/button"

export const ButtonVariants = clientEntry(import.meta.url, function ButtonVariants() {
  return () => (
    <div class="button-row">
      <Button class="button" data-variant="solid">
        Publish
      </Button>
      <Button class="button">Preview</Button>
      <Button class="button" data-variant="ghost">
        Cancel
      </Button>
      <Button class="button" data-variant="destructive">
        Delete
      </Button>
      <Button class="button" disabled focusableWhenDisabled title="Fill in the title first">
        Disabled, still focusable
      </Button>
    </div>
  )
})
