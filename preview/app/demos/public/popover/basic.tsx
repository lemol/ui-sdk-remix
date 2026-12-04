import { clientEntry } from "remix/component"
import { Field, FieldLabel } from "ui-sdk-remix/field"
import { Input } from "ui-sdk-remix/input"
import {
  Popover,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "ui-sdk-remix/popover"

export const PopoverDemo = clientEntry(import.meta.url, function PopoverDemo() {
  return () => (
    <Popover>
      <PopoverTrigger>Share</PopoverTrigger>
      <PopoverContent sideOffset={8}>
        <PopoverArrow />
        <PopoverTitle>Share this document</PopoverTitle>
        <PopoverDescription>Anyone with the link can view it.</PopoverDescription>
        <Field>
          <FieldLabel>Link</FieldLabel>
          <Input readOnly defaultValue="https://example.com/d/q3-plan" />
        </Field>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <PopoverClose data-variant="solid">Done</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  )
})
