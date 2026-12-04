import { clientEntry, type Handle } from "remix/component"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "ui-sdk-remix/command"
import { Dialog, DialogBackdrop, DialogContent, DialogTitle, DialogTrigger } from "ui-sdk-remix/dialog"
import { useShortcutHint } from "ui-sdk-remix/shortcuts"

const actions = ["Go to inbox", "Go to drafts", "Compose message", "Archive selected", "Mark all as read"]

// A command palette in a dialog, opened by its button or by Mod+J.
export const CommandDialog = clientEntry(import.meta.url, function CommandDialog(handle: Handle) {
  const hint = useShortcutHint(handle, "Mod+J")
  let open = false
  let last = ""

  return () => (
    <div>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          open = next
          handle.update()
        }}
      >
        <DialogTrigger shortcut="Mod+J">
          Open palette <kbd>{hint.text}</kbd>
        </DialogTrigger>
        <DialogBackdrop />
        <DialogContent>
          <DialogTitle>Mail commands</DialogTitle>
          <Command
            aria-label="Mail commands"
            onAction={(value) => {
              last = value
              open = false
              handle.update()
            }}
          >
            <div>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5" />
                <path d="m10.5 10.5 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
              <CommandInput placeholder="What do you need?" />
            </div>
            <CommandList>
              {actions.map((action) => (
                <CommandItem key={action} value={action}>
                  {action}
                </CommandItem>
              ))}
              <CommandEmpty>Nothing matches.</CommandEmpty>
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
      <p aria-live="polite">
        {last ? `Ran “${last}”` : "No command run yet."}
      </p>
    </div>
  )
})
