import { type Handle } from "remix/component"
import { createPopoverController } from "@ui-sdk/core/popover"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "../../../src/popover.ts"
import { mount } from "./mount.tsx"

const controller = createPopoverController()

function App(_handle: Handle) {
  return () => (
    <main>
      <header>
        <PopoverTrigger controller={controller}>Detached trigger</PopoverTrigger>
      </header>
      <Popover controller={controller}>
        <PopoverContent>
          <PopoverTitle>Linked</PopoverTitle>
        </PopoverContent>
      </Popover>
    </main>
  )
}

mount(<App />)
