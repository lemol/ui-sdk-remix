import { clientEntry, css, type Handle } from "remix/component"
import { listbox } from "ui-sdk-remix/listbox"

const groups = [
  {
    id: "date",
    label: "By date",
    items: [
      { value: "newest", label: "Newest first", icon: "↓" },
      { value: "oldest", label: "Oldest first", icon: "↑" },
    ],
  },
  {
    id: "name",
    label: "By name",
    items: [
      { value: "a-z", label: "A to Z", icon: "A" },
      { value: "z-a", label: "Z to A", icon: "Z" },
    ],
  },
]

const list = css({ maxWidth: "16rem" })
// web.css draws no listbox separator, so this one is ours.
const line = css({
  height: "1px",
  margin: "0.25rem 0",
  background: "currentColor",
  opacity: 0.15,
})
const icon = css({
  display: "inline-block",
  width: "1.25rem",
  textAlign: "center",
  opacity: 0.6,
})

export const ListboxMixins = clientEntry(import.meta.url, function ListboxMixins(handle: Handle) {
  let sort = "newest"
  let reason = ""

  return () => (
    <form>
      <p id="sort-label">Sort files</p>
      <listbox.Context name="sort" defaultValue="newest">
        <div
          aria-labelledby="sort-label"
          mix={[
            list,
            listbox.root(),
            listbox.onValueChange((event) => {
              sort = String(event.value)
              reason = String(event.reason)
              handle.update()
            }),
          ]}
        >
          {groups.flatMap((group, index) => [
            index > 0 && <div key={`separator-${group.id}`} mix={[line, listbox.separator()]} />,
            <listbox.GroupContext key={group.id}>
              <div mix={listbox.group()}>
                <div mix={listbox.groupLabel()}>{group.label}</div>
                {group.items.map((item) => (
                  <listbox.ItemContext key={item.value} value={item.value} label={item.label}>
                    <div mix={listbox.item()}>
                      <span mix={[icon, listbox.itemIcon()]}>{item.icon}</span>
                      {item.label}
                      <span mix={listbox.itemIndicator()} />
                    </div>
                  </listbox.ItemContext>
                ))}
              </div>
            </listbox.GroupContext>,
          ])}
        </div>
        <input mix={listbox.formInput()} />
      </listbox.Context>
      <p>
        Sort: <code>{sort}</code>
        {reason && (
          <>
            {" "}
            by <code>{reason}</code>
          </>
        )}
      </p>
    </form>
  )
})
