import { clientEntry, on, type Handle } from "remix/component"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "../../src/dialog.ts"
import { Popover, PopoverClose, PopoverContent, PopoverTitle, PopoverTrigger } from "../../src/popover.ts"
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "../../src/progress.tsx"
import { Switch, SwitchThumb } from "../../src/switch.tsx"
import { Tabs, TabsList, TabsPanel, TabsTab } from "../../src/tabs.ts"
import { Toggle, ToggleGroup } from "../../src/toggle.tsx"

/**
 * A server-rendered island: the server renders it to HTML, and `run()`
 * hydrates it in the browser through `clientEntry`, the way a Remix app
 * makes part of a page interactive.
 */
export const Island = clientEntry(
  `${import.meta.url}#Island`,
  function Island(handle: Handle<{ initialTab: string; progress: number }>) {
    let submitted = ""
    let progress = handle.props.progress
    let dialogResult = ""
    return () => (
      <div data-testid="island">
        <Tabs defaultValue={handle.props.initialTab}>
          <TabsList>
            <TabsTab value="general">General</TabsTab>
            <TabsTab value="advanced">Advanced</TabsTab>
          </TabsList>
          <TabsPanel value="general">General settings</TabsPanel>
          <TabsPanel value="advanced">Advanced settings</TabsPanel>
        </Tabs>

        <form
          data-testid="form"
          mix={on("submit", (event) => {
            event.preventDefault()
            submitted = new URLSearchParams(new FormData(event.currentTarget) as never).toString()
            handle.update()
          })}
        >
          <Switch name="notifications" value="on" defaultChecked>
            <SwitchThumb />
          </Switch>
          <ToggleGroup defaultValue={["bold"]} multiple aria-label="Formatting">
            <Toggle value="bold">Bold</Toggle>
            <Toggle value="italic">Italic</Toggle>
          </ToggleGroup>
          <button type="submit">Submit</button>
          <output data-testid="submitted">{submitted}</output>
        </form>

        <Progress value={progress}>
          <ProgressLabel>Upload</ProgressLabel>
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
          <ProgressValue data-testid="progress-value" />
        </Progress>
        <button
          data-testid="advance"
          mix={on("click", () => {
            progress = Math.min(100, progress + 25)
            handle.update()
          })}
        >
          Advance
        </button>

        <Popover>
          <PopoverTrigger>Open popover</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Popover title</PopoverTitle>
            <PopoverClose>Close popover</PopoverClose>
          </PopoverContent>
        </Popover>

        <Dialog
          onOpenChange={(open) => {
            if (!open) {
              handle.update()
            }
          }}
        >
          <DialogTrigger>Open dialog</DialogTrigger>
          <DialogContent>
            <DialogTitle>Delete file?</DialogTitle>
            <DialogDescription>This can't be undone.</DialogDescription>
            <DialogClose
              value="cancel"
              mix={on("click", () => {
                dialogResult = "cancel"
              })}
            >
              Cancel
            </DialogClose>
            <DialogClose
              value="delete"
              mix={on("click", () => {
                dialogResult = "delete"
              })}
            >
              Delete
            </DialogClose>
          </DialogContent>
        </Dialog>
        <output data-testid="dialog-result">{dialogResult}</output>
      </div>
    )
  },
)

export function Document() {
  return () => (
    <html>
      <head>
        <meta charset="utf-8" />
        <title>ui-sdk-remix island</title>
      </head>
      <body>
        <Island initialTab="advanced" progress={25} />
        <script type="module" src="/assets/client.js" />
      </body>
    </html>
  )
}
