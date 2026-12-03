import { clientEntry, on, type Handle, type RemixNode } from "remix/component"
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "ui-sdk-remix/tabs"
import { Toggle } from "ui-sdk-remix/toggle"

export type ExampleFile = {
  name: string
  /** The file, highlighted on the server. */
  code: RemixNode
  /** The file's text, for the copy button. */
  source: string
}

type ExampleCodeProps = {
  label: string
  files: ExampleFile[]
}

/**
 * An example's files, one tab each, under its live preview. The code shows
 * its first lines until expanded, and copies with a button.
 *
 * The preview isn't part of this client entry: Remix renders components in
 * a client entry's props to plain HTML, so the demo, a client entry of its
 * own, renders beside it in the server's page.
 */
export const ExampleCode = clientEntry(
  import.meta.url,
  function ExampleCode(handle: Handle<ExampleCodeProps>) {
    let selected: string | undefined
    let expanded = false
    let copied = false
    let timer: ReturnType<typeof setTimeout> | undefined
    handle.signal.addEventListener("abort", () => clearTimeout(timer))

    async function copy() {
      const { files } = handle.props
      const file = files.find((file) => file.name === selected) ?? files[0]
      if (!file) return
      await navigator.clipboard.writeText(file.source)
      copied = true
      handle.update()
      clearTimeout(timer)
      timer = setTimeout(() => {
        copied = false
        handle.update()
      }, 1500)
    }

    return () => {
      const { label, files } = handle.props
      const first = files[0]?.name
      return (
        <Tabs
          class="example-code"
          data-expanded={expanded ? "" : undefined}
          defaultValue={first}
          onValueChange={(value) => {
            selected = value as string
          }}
        >
          <div class="example-bar">
            <TabsList class="example-tabs" aria-label={`${label} files`}>
              {files.map((file) => (
                <TabsTab key={file.name} value={file.name}>
                  {file.name}
                </TabsTab>
              ))}
              <TabsIndicator class="example-indicator" />
            </TabsList>
            <div class="example-actions">
              <button type="button" class="example-button" mix={on("click", copy)}>
                {copied ? "Copied" : "Copy"}
              </button>
              <Toggle
                class="example-button"
                pressed={expanded}
                onPressedChange={(pressed) => {
                  expanded = pressed
                  handle.update()
                }}
              >
                {expanded ? "Collapse" : "Expand"}
              </Toggle>
            </div>
          </div>
          {files.map((file) => (
            <TabsPanel key={file.name} value={file.name} class="example-file" tabIndex={-1}>
              <pre>
                <code>{file.code}</code>
              </pre>
            </TabsPanel>
          ))}
        </Tabs>
      )
    }
  },
)
