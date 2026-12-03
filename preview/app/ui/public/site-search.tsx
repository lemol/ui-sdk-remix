import { clientEntry, navigate, type Handle } from "remix/component"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "ui-sdk-remix/command"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "ui-sdk-remix/dialog"
import { useShortcutHint } from "ui-sdk-remix/shortcuts"

type SearchItem = { title: string; description: string; href: string }

/** Searches the components from a dialog, opened by its button or by Mod+K. */
export const SiteSearch = clientEntry(
  import.meta.url,
  function SiteSearch(handle: Handle<{ items: SearchItem[] }>) {
    const hint = useShortcutHint(handle, "Mod+K")
    let open = false

    return () => (
      <Dialog
        open={open}
        onOpenChange={(next) => {
          open = next
          handle.update()
        }}
      >
        <DialogTrigger class="search-trigger" shortcut="Mod+K" aria-label="Search components">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5" />
            <path d="m10.5 10.5 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          <span class="search-trigger-text">Search components</span>
          <kbd aria-hidden="true">{hint.text}</kbd>
        </DialogTrigger>
        <DialogContent class="search-dialog">
          <DialogTitle class="visually-hidden">Search components</DialogTitle>
          <Command
            class="search-command"
            aria-label="Components"
            onAction={(href) => {
              open = false
              handle.update()
              navigate(href)
            }}
          >
            <CommandInput class="search-input" placeholder="Search components…" />
            <CommandList class="search-list">
              {handle.props.items.map((item) => (
                <CommandItem key={item.href} class="search-item" value={item.href} label={item.title}>
                  <span class="search-item-title">{item.title}</span>
                  <span class="search-item-description">{item.description}</span>
                </CommandItem>
              ))}
              <CommandEmpty class="search-empty">No components match.</CommandEmpty>
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    )
  },
)
