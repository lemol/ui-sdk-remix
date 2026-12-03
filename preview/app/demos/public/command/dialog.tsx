import { clientEntry, type Handle } from "remix/component"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "ui-sdk-remix/command"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "ui-sdk-remix/dialog"
import { useShortcutHint } from "ui-sdk-remix/shortcuts"

const actions = ["Go to inbox", "Go to drafts", "Compose message", "Archive selected", "Mark all as read"]

// A command palette in a dialog, opened by its button or by Mod+J.
export const CommandDialog = clientEntry(import.meta.url, function CommandDialog(handle: Handle) {
  const hint = useShortcutHint(handle, "Mod+J")
  let open = false
  let last = ""

  return () => (
    <div class="command-demo command-demo-center">
      <Dialog
        open={open}
        onOpenChange={(next) => {
          open = next
          handle.update()
        }}
      >
        <DialogTrigger class="command-open" shortcut="Mod+J">
          Open palette <kbd>{hint.text}</kbd>
        </DialogTrigger>
        <DialogContent class="command-dialog">
          <DialogTitle class="command-dialog-title">Mail commands</DialogTitle>
          <Command
            class="command command-in-dialog"
            aria-label="Mail commands"
            onAction={(value) => {
              last = value
              open = false
              handle.update()
            }}
          >
            <div class="command-header">
              <CommandInput class="command-input" placeholder="What do you need?" />
            </div>
            <CommandList class="command-list">
              {actions.map((action) => (
                <CommandItem key={action} class="command-item" value={action}>
                  {action}
                </CommandItem>
              ))}
              <CommandEmpty class="command-empty">Nothing matches.</CommandEmpty>
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
      <p class="command-output" aria-live="polite">
        {last ? `Ran “${last}”` : "No command run yet."}
      </p>
    </div>
  )
})
