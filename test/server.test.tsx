import { describe, expect, test } from "bun:test"
import type { RemixNode } from "remix/component"
import { renderToString } from "remix/component/server"
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "../src/accordion.ts"
import { Avatar, AvatarFallback, AvatarImage } from "../src/avatar.ts"
import { Button } from "../src/button.ts"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../src/collapsible.ts"
import { AlertDialog, AlertDialogTrigger, Dialog, DialogContent, DialogTitle, DialogTrigger } from "../src/dialog.ts"
import { Label } from "../src/label.ts"
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "../src/meter.tsx"
import { Popover, PopoverContent, PopoverTrigger } from "../src/popover.ts"
import { Progress, ProgressLabel, ProgressValue } from "../src/progress.tsx"
import { Resizable, ResizableHandle, ResizablePanel } from "../src/resizable.ts"
import { Separator } from "../src/separator.ts"
import { Switch, SwitchThumb } from "../src/switch.tsx"
import { Tabs, TabsList, TabsPanel, TabsTab } from "../src/tabs.ts"
import { Timeline, TimelineItem, TimelineTitle } from "../src/timeline.ts"
import { Toggle, ToggleGroup } from "../src/toggle.tsx"
import { Tooltip, TooltipContent, TooltipTrigger } from "../src/tooltip.ts"

const html = (node: RemixNode) => renderToString(node)

/** The opening tag of the first element with this `data-slot`. */
const tag = (markup: string, slot: string) =>
  markup.match(new RegExp(`<[a-z0-9]+ [^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? ""

describe("server rendering", () => {
  test("Collapsible renders its state, ids and references", async () => {
    const markup = await html(
      <Collapsible defaultOpen>
        <CollapsibleTrigger class="trigger">{(state) => (state.open ? "Hide" : "Show")}</CollapsibleTrigger>
        <CollapsiblePanel>Content</CollapsiblePanel>
      </Collapsible>,
    )
    const trigger = tag(markup, "collapsible-trigger")
    expect(trigger).toContain('aria-expanded="true"')
    expect(trigger).toContain('class="trigger"')
    const panelId = tag(markup, "collapsible-panel").match(/id="([^"]+)"/)?.[1]
    expect(panelId).toBeTruthy()
    expect(trigger).toContain(`aria-controls="${panelId}"`)
    expect(markup).toContain(">Hide</button>")
    expect(markup).toContain("Content")
  })

  test("a closed Collapsible renders no panel", async () => {
    const markup = await html(
      <Collapsible>
        <CollapsibleTrigger>Show</CollapsibleTrigger>
        <CollapsiblePanel>Content</CollapsiblePanel>
      </Collapsible>,
    )
    expect(markup).not.toContain("Content")
    expect(tag(markup, "collapsible-trigger")).toContain('aria-expanded="false"')
  })

  test("Tabs renders the selected tab and only its panel", async () => {
    const markup = await html(
      <Tabs defaultValue="b">
        <TabsList>
          <TabsTab value="a">A</TabsTab>
          <TabsTab value="b">B</TabsTab>
        </TabsList>
        <TabsPanel value="a">Panel A</TabsPanel>
        <TabsPanel value="b">Panel B</TabsPanel>
      </Tabs>,
    )
    expect(markup).toMatch(/aria-selected="false"[^>]*>A</)
    expect(markup).toMatch(/tabindex="0" aria-selected="true"[^>]*>B</)
    expect(markup).toContain("Panel B")
    expect(markup).not.toContain("Panel A")
    const tabId = markup.match(/id="([^"]+-tab-b)"/)?.[1]
    expect(tag(markup, "tabs-panel")).toContain(`aria-labelledby="${tabId}"`)
  })

  test("an author's id and aria-label win over the part's", async () => {
    const markup = await html(
      <Tabs defaultValue="a">
        <TabsList aria-label="Sections">
          <TabsTab value="a" id="first-tab">
            A
          </TabsTab>
        </TabsList>
        <TabsPanel value="a">Panel A</TabsPanel>
      </Tabs>,
    )
    expect(tag(markup, "tabs-list")).toContain('aria-label="Sections"')
    expect(tag(markup, "tabs-tab")).toContain('id="first-tab"')
    expect(tag(markup, "tabs-panel")).toContain('aria-labelledby="first-tab"')
  })

  test("Accordion items share their value with their parts", async () => {
    const markup = await html(
      <Accordion defaultValue={["one"]}>
        <AccordionItem value="one">
          <AccordionHeader>
            <AccordionTrigger>One</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>Panel one</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="two">
          <AccordionHeader>
            <AccordionTrigger>Two</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>Panel two</AccordionPanel>
        </AccordionItem>
      </Accordion>,
    )
    expect(markup).toMatch(/aria-expanded="true"[^>]*>One</)
    expect(markup).toMatch(/aria-expanded="false"[^>]*>Two</)
    expect(markup).toContain("Panel one")
    expect(markup).not.toContain("Panel two")
    expect(markup).toContain("<h3")
  })

  test("Switch renders a button and a native checkbox for its form", async () => {
    const markup = await html(
      <Switch name="wifi" defaultChecked>
        <SwitchThumb />
      </Switch>,
    )
    expect(tag(markup, "switch")).toContain('role="switch"')
    expect(tag(markup, "switch")).toContain('aria-checked="true"')
    const input = tag(markup, "switch-input")
    expect(input).toContain('type="checkbox"')
    expect(input).toContain('name="wifi"')
    expect(input).toContain(" checked")
  })

  test("Toggle and ToggleGroup render their pressed state", async () => {
    const single = await html(<Toggle defaultPressed>Mute</Toggle>)
    expect(tag(single, "toggle")).toContain('aria-pressed="true"')
    const group = await html(
      <ToggleGroup defaultValue={["b"]}>
        <Toggle value="a">A</Toggle>
        <Toggle value="b">B</Toggle>
      </ToggleGroup>,
    )
    expect(tag(group, "toggle-group")).toContain('role="group"')
    expect(group).toMatch(/aria-pressed="false"[^>]*>A</)
    expect(group).toMatch(/aria-pressed="true"[^>]*>B</)
  })

  test("Progress and Meter render their values as attributes and text", async () => {
    const progress = await html(
      <Progress value={40}>
        <ProgressLabel>Upload</ProgressLabel>
        <ProgressValue />
      </Progress>,
    )
    expect(tag(progress, "progress")).toContain('role="progressbar"')
    expect(tag(progress, "progress")).toContain('aria-valuenow="40"')
    expect(progress).toContain(">40%</span>")

    const meter = await html(
      <Meter value={3} max={4}>
        <MeterLabel>Storage</MeterLabel>
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
        <MeterValue>{(state) => `${state.text} full`}</MeterValue>
      </Meter>,
    )
    expect(tag(meter, "meter")).toContain('role="meter"')
    expect(meter).toContain("75% full")
  })

  test("Button, Label, Separator, Avatar, Timeline and Resizable render their parts", async () => {
    const markup = await html(
      <div>
        <Button disabled>Save</Button>
        <Label>Name</Label>
        <Separator orientation="vertical" />
        <Avatar>
          <AvatarImage src="/a.png" alt="" />
          <AvatarFallback>AB</AvatarFallback>
        </Avatar>
        <Timeline>
          <TimelineItem value="1">
            <TimelineTitle>Created</TimelineTitle>
          </TimelineItem>
        </Timeline>
        <Resizable>
          <ResizablePanel>Left</ResizablePanel>
          <ResizableHandle />
          <ResizablePanel>Right</ResizablePanel>
        </Resizable>
      </div>,
    )
    expect(tag(markup, "button")).toContain("disabled")
    expect(tag(markup, "label")).toMatch(/^<label/)
    expect(tag(markup, "separator")).toContain('aria-orientation="vertical"')
    expect(markup).toContain('data-slot="avatar-fallback"')
    expect(markup).toContain('data-slot="timeline-title"')
    expect(tag(markup, "resizable-handle")).toContain('role="separator"')
  })

  test("closed overlays render their triggers and no visible content", async () => {
    const markup = await html(
      <div>
        <Popover>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent>Popover content</PopoverContent>
        </Popover>
        <Dialog>
          <DialogTrigger>Open dialog</DialogTrigger>
          <DialogContent>
            <DialogTitle>Dialog content</DialogTitle>
          </DialogContent>
        </Dialog>
        <AlertDialog>
          <AlertDialogTrigger>Delete</AlertDialogTrigger>
        </AlertDialog>
        <Tooltip>
          <TooltipTrigger>Hover</TooltipTrigger>
          <TooltipContent>Tooltip content</TooltipContent>
        </Tooltip>
      </div>,
    )
    expect(tag(markup, "popover-trigger")).toContain('aria-expanded="false"')
    expect(tag(markup, "dialog-trigger")).toContain('aria-haspopup="dialog"')
    expect(markup).toContain('data-slot="alert-dialog-trigger"')
    expect(markup).toContain('data-slot="tooltip-trigger"')
    expect(markup).not.toContain("Popover content")
    expect(markup).not.toContain("Dialog content")
    // A closed tooltip's content stays, hidden, so the trigger's aria-describedby finds it.
    expect(tag(markup, "tooltip-content")).toContain(" hidden")
  })

  test("an open Dialog renders its content on the server", async () => {
    const markup = await html(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Welcome</DialogTitle>
        </DialogContent>
      </Dialog>,
    )
    expect(tag(markup, "dialog-content")).toContain('role="dialog"')
    expect(markup).toContain("Welcome")
  })

  test("parts outside their root say so", async () => {
    expect(html(<CollapsibleTrigger>Lost</CollapsibleTrigger>)).rejects.toThrow(
      "<CollapsibleTrigger> must be used inside <Collapsible>.",
    )
  })
})
