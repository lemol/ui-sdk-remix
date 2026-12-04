import { clientEntry } from "remix/component"
import { field } from "ui-sdk-remix/field"
import { radioGroup } from "ui-sdk-remix/radio"

const options = [
  { value: "all", label: "All new messages" },
  { value: "mentions", label: "Direct messages and mentions" },
  { value: "none", label: "Nothing" },
]

export const RadioDemo = clientEntry(import.meta.url, function RadioDemo() {
  return () => (
    <field.Context>
      <div mix={field.root()}>
        <label mix={field.label()}>Notify me about</label>
        <radioGroup.Context name="notify" defaultValue="mentions">
          {/* The field's control mixin goes first, so the group takes the field's id and label. */}
          <div mix={[field.control(), radioGroup.group()]}>
            {options.map((option) => (
              <radioGroup.RootContext key={option.value} value={option.value}>
                <label>
                  <button mix={radioGroup.root()}>
                    <span mix={radioGroup.indicator()} />
                  </button>
                  <input mix={radioGroup.input({ value: option.value })} />
                  {option.label}
                </label>
              </radioGroup.RootContext>
            ))}
          </div>
        </radioGroup.Context>
      </div>
    </field.Context>
  )
})
