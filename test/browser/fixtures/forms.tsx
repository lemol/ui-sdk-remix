import { on, type Handle } from "remix/component"
import { Field, FieldDescription, FieldError, FieldLabel } from "../../../src/field.tsx"
import { Input, InputClear, InputGroup } from "../../../src/input.tsx"
import { Textarea } from "../../../src/textarea.tsx"
import { log, mount } from "./mount.tsx"

function Forms(handle: Handle) {
  let name = "Ada"
  return () => (
    <main>
      <form
        data-testid="field-form"
        mix={on("submit", (event) => {
          event.preventDefault()
          log(`submit:${new URLSearchParams(new FormData(event.currentTarget) as never).toString()}`)
        })}
      >
        <Field name="email">
          <FieldLabel>Email</FieldLabel>
          <Input type="email" required />
          <FieldDescription>We never share it.</FieldDescription>
          <FieldError match="valueMissing">Enter an email.</FieldError>
        </Field>
        <Field name="bio">
          <FieldLabel>Bio</FieldLabel>
          <Textarea defaultValue="Hello" />
        </Field>
        <button type="submit">Submit</button>
      </form>

      <section data-testid="own-id">
        <Field>
          <FieldLabel>Nickname</FieldLabel>
          <Input id="nickname" />
        </Field>
        <InputGroup>
          <Input aria-label="Search" defaultValue="query" />
          <InputClear aria-label="Clear search" />
        </InputGroup>
      </section>

      <section data-testid="controlled-input">
        <Input
          aria-label="Name"
          value={name}
          onValueChange={(next) => {
            name = next
            handle.update()
          }}
        />
        <output>{name}</output>
      </section>
    </main>
  )
}

mount(<Forms />)
