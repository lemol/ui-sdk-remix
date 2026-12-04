import { clientEntry, type Handle } from "remix/component"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
  CommandPage,
  CommandSeparator,
  CommandShortcut,
} from "ui-sdk-remix/command"

const icon = (path: string) => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d={path} fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
)

export const CommandDemo = clientEntry(import.meta.url, function CommandDemo(handle: Handle) {
  let pages: string[] = []
  let last = ""

  return () => (
    <div>
      <Command
        aria-label="Commands"
        pages={pages}
        onPagesChange={(next) => {
          pages = next
          handle.update()
        }}
        onAction={(value) => {
          last = value
          handle.update()
        }}
      >
        <div>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5" />
            <path d="m10.5 10.5 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
          {pages.length > 0 && <span>{"Theme\u00a0›"}</span>}
          <CommandInput placeholder={pages.length ? "Pick a theme…" : "Type a command…"} />
        </div>
        <CommandList>
          <CommandPage>
            <CommandGroup>
              <CommandGroupLabel>Files</CommandGroupLabel>
              <CommandItem value="new-file" shortcut="Mod+Shift+N">
                <CommandItemIcon>{icon("M4 2h5l3 3v9H4zM9 2v3h3")}</CommandItemIcon>
                New file
                <CommandShortcut />
              </CommandItem>
              <CommandItem value="open-recent" keywords={["history"]}>
                <CommandItemIcon>{icon("M8 4v4l2.5 1.5M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0z")}</CommandItemIcon>
                Open recent
              </CommandItem>
              <CommandItem value="share" disabled>
                <CommandItemIcon>{icon("M8 10V2M5 5l3-3 3 3M3 9v4h10V9")}</CommandItemIcon>
                Share (needs sign-in)
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup>
              <CommandGroupLabel>Preferences</CommandGroupLabel>
              <CommandItem value="theme" page="theme">
                <CommandItemIcon>{icon("M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2v12")}</CommandItemIcon>
                Change theme…
              </CommandItem>
              <CommandItem value="settings" shortcut="Mod+,">
                <CommandItemIcon>{icon("M2 5h8M12 5h2M2 11h2M6 11h8M10 3.5v3M4 9.5v3")}</CommandItemIcon>
                Open settings
                <CommandShortcut />
              </CommandItem>
            </CommandGroup>
          </CommandPage>
          <CommandPage value="theme">
            <CommandItem value="theme-light">Light</CommandItem>
            <CommandItem value="theme-dark">Dark</CommandItem>
            <CommandItem value="theme-system">Match the system</CommandItem>
          </CommandPage>
          <CommandEmpty>No commands found.</CommandEmpty>
        </CommandList>
      </Command>
      <p aria-live="polite">
        {last ? (
          <>
            Ran <code>{last}</code>
          </>
        ) : (
          "Pick a command. Backspace in an empty field goes back a page."
        )}
      </p>
    </div>
  )
})
