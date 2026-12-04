import { createLocalStorage, createPreference } from "@ui-sdk/core"
import { clientEntry, type Handle } from "remix/component"
import { Preferences, usePreference } from "ui-sdk-remix/preferences"
import { toggle, toggleGroup } from "ui-sdk-remix/toggle"

// Not global: the attributes go on the Preferences element, so they style only what's inside it.
const density = createPreference({
  values: ["comfortable", "compact"],
  defaultValue: "comfortable",
  attribute: "data-density",
  storage: createLocalStorage("preview-reading-density"),
})

const textSize = createPreference({
  values: ["small", "medium", "large"],
  defaultValue: "medium",
  attribute: "data-text-size",
  storage: createLocalStorage("preview-reading-text-size"),
})

/** What a choice needs of a preference, whatever its values. */
type Choosable = {
  values: readonly string[]
  initialState: { value: string }
  get(): { value: string }
  set(value: string): void
  subscribe(listener: () => void): () => void
}

/** A toggle that joins the nearest toggle group: `group` hands it the group's api. */
function GroupToggle(handle: Handle<{ value: string; label: string }>) {
  let group: (() => ReturnType<typeof toggleGroup.read>["api"]) | undefined
  return () => {
    const view = toggleGroup.read(handle)
    group ??= () => view.api
    return (
      <toggle.Context value={handle.props.value} group={group}>
        <button mix={toggle.root()}>{handle.props.label}</button>
      </toggle.Context>
    )
  }
}

function Choice(handle: Handle<{ label: string; preference: Choosable }>) {
  const state = usePreference(handle, handle.props.preference)
  return () => {
    const { label, preference } = handle.props
    return (
      <div style={{ display: "grid", gap: "0.375rem" }}>
        <span>{label}</span>
        <toggleGroup.Context
          value={[state().value]}
          onValueChange={(value) => {
            if (value[0]) preference.set(value[0])
          }}
        >
          <div aria-label={label} mix={toggleGroup.group()}>
            {preference.values.map((option) => (
              <GroupToggle key={option} value={option} label={option[0]!.toUpperCase() + option.slice(1)} />
            ))}
          </div>
        </toggleGroup.Context>
      </div>
    )
  }
}

export const PreferencesDemo = clientEntry(import.meta.url, function PreferencesDemo() {
  return () => (
    <Preferences preferences={[density, textSize]}>
      <div style={{ display: "grid", gap: "1.5rem", width: "min(100%, 26rem)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
          <Choice label="Density" preference={density} />
          <Choice label="Text size" preference={textSize} />
        </div>
        <ul class="preferences-inbox">
          <li>
            <strong>Release notes</strong>
            <span>Every component now has a page with a live demo.</span>
          </li>
          <li>
            <strong>Design review</strong>
            <span>Moved to Thursday at 15:00.</span>
          </li>
          <li>
            <strong>Build passed</strong>
            <span>137 tests, typecheck and exports.</span>
          </li>
        </ul>
      </div>
    </Preferences>
  )
})
