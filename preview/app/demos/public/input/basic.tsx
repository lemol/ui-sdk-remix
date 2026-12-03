import { clientEntry } from "remix/component"
import { Input, InputClear, InputGroup } from "ui-sdk-remix/input"

export const InputDemo = clientEntry(import.meta.url, function InputDemo() {
  return () => (
    <InputGroup class="input-group">
      <svg class="input-icon" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="7" cy="7" r="4.5" />
        <path d="m10.5 10.5 3 3" />
      </svg>
      <Input class="input" type="search" aria-label="Search" placeholder="Search projects" defaultValue="Remix" />
      <InputClear class="input-clear" aria-label="Clear search">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m5 5 6 6M11 5l-6 6" />
        </svg>
      </InputClear>
    </InputGroup>
  )
})
