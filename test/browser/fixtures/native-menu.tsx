import { on, type Handle } from "remix/component"
import { ColorPicker } from "../../../src/native/color-picker.ts"
import { DateInput } from "../../../src/native/date-input.ts"
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from "../../../src/native/drawer.ts"
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel, field } from "../../../src/native/field.ts"
import { FileInput } from "../../../src/native/file-input.ts"
import { input } from "../../../src/native/input.ts"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../../../src/native/hover-card.ts"
import { Menu, MenuContent, MenuItem, MenuItems, MenuTrigger, menu } from "../../../src/native/menu.ts"
import { Meter } from "../../../src/native/meter.ts"
import { NumberInput } from "../../../src/native/number-input.ts"
import { OTPInput } from "../../../src/native/otp-input.ts"
import { Progress } from "../../../src/native/progress.ts"
import { Rating } from "../../../src/native/rating.ts"
import { SegmentedControl } from "../../../src/native/segmented-control.ts"
import { TimeInput } from "../../../src/native/time-input.ts"
import { log, mount } from "./mount.tsx"

const box = { position: "absolute", width: "120px", height: "30px" } as const

/** A menu from mixins, reporting its changes as events. */
function MixinMenu() {
  return () => (
    <section
      mix={menu.onOpenChange((event) => {
        log(`menu:${String(event.value)}:${event.reason}:${event.source}:${event.cause?.type}`)
      })}
    >
      <menu.Context>
        <button mix={menu.trigger()} style={{ ...box, left: "300px", top: "40px" }}>
          Actions
        </button>
        <div mix={menu.content({ sideOffset: 6 })} style={{ width: "160px", padding: "0", border: "0" }}>
          <div mix={menu.items()}>
            <button mix={menu.item({ onSelect: () => log("select:rename") })}>Rename</button>
            <button mix={menu.item({ disabled: true, onSelect: () => log("select:archive") })}>Archive</button>
            <button mix={menu.item({ closeOnSelect: false, onSelect: () => log("select:pin") })}>Pin</button>
            <hr aria-hidden="true" />
            <a href="#deleted" mix={menu.item({ onSelect: () => log("select:delete") })}>
              Delete
            </a>
          </div>
        </div>
      </menu.Context>
      <button style={{ ...box, left: "500px", top: "40px" }}>After menu</button>
    </section>
  )
}

/** Component parts, controlled by the app. */
function ControlledMenu(handle: Handle) {
  let open = false
  return () => (
    <section>
      <Menu
        open={open}
        onOpenChange={(next, details) => {
          log(`controlled-menu:${next}:${details.reason}`)
          open = next
          void handle.update()
        }}
      >
        <MenuTrigger style={{ ...box, left: "20px", top: "40px" }}>More</MenuTrigger>
        <MenuContent aria-label="More menu">
          <MenuItems>
            <MenuItem>First</MenuItem>
            <MenuItem>Second</MenuItem>
          </MenuItems>
        </MenuContent>
      </Menu>
      <button
        mix={on("click", () => {
          open = true
          void handle.update()
        })}
        style={{ ...box, left: "150px", top: "40px" }}
      >
        Open more
      </button>
    </section>
  )
}

/** The rest of the second batch, in a form. */
function More(handle: Handle) {
  let stars: number | null = 2
  let done = 3
  return () => (
    <form style={{ marginTop: "300px" }}>
      <HoverCard delay={50} closeDelay={50}>
        <HoverCardTrigger href="#profile">Ada Lovelace</HoverCardTrigger>
        <HoverCardContent>
          <h3>Ada Lovelace</h3>
          <p>Wrote the first program.</p>
        </HoverCardContent>
      </HoverCard>
      <Drawer>
        <DrawerTrigger>Open drawer</DrawerTrigger>
        <DrawerContent side="right">
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerClose>Close drawer</DrawerClose>
        </DrawerContent>
      </Drawer>
      <NumberInput
        aria-label="Quantity"
        name="quantity"
        min="0"
        defaultValue={2}
        onValueChange={(next) => log(`number:${String(next)}:${typeof next}`)}
      />
      <DateInput aria-label="Due" name="due" defaultValue="2026-12-07" onValueChange={(next) => log(`date:${next}`)} />
      <TimeInput aria-label="At" name="at" defaultValue="09:30" />
      <ColorPicker aria-label="Accent" name="accent" defaultValue="#ff8800" />
      <OTPInput aria-label="Code" name="code" maxLength={6} onValueChange={(next) => log(`otp:${next}`)} />
      <FileInput aria-label="Upload" name="upload" multiple onValueChange={(files) => log(`files:${files.map((file) => file.name).join(",")}`)} />
      <SegmentedControl defaultValue="week" onValueChange={(next, details) => log(`segment:${String(next)}:${details.reason}`)}>
        {["day", "week", "month"].map((view) => (
          <label key={view}>
            <input type="radio" name="view" value={view} /> View {view}
          </label>
        ))}
      </SegmentedControl>
      <Rating
        value={stars}
        onValueChange={(next) => {
          log(`rating:${String(next)}:${typeof next}`)
          stars = next
          void handle.update()
        }}
      >
        {[1, 2, 3].map((star) => (
          <label key={star}>
            <input type="radio" name="stars" value={star} /> {star} stars
          </label>
        ))}
      </Rating>
      <Progress aria-label="Uploading" value={done} max={12} format={(value) => `${value} of 12 files`} />
      <Progress aria-label="Waiting" />
      <Meter aria-label="Disk" value={30} min={10} max={50} low={20} />
      <button
        type="button"
        mix={on("click", () => {
          done = 12
          void handle.update()
        })}
      >
        Finish upload
      </button>
    </form>
  )
}

/** Fields the browser validates, one with an error from the server. */
function Fields() {
  return () => (
    <form data-testid="fields" mix={input.onValueChange((event) => log(`user:${String(event.value)}`))}>
      <Field onInvalidChange={(invalid) => log(`invalid:${invalid}`)}>
        <FieldLabel>Email</FieldLabel>
        <FieldControl type="email" name="email" required />
        <FieldDescription>We only send receipts.</FieldDescription>
        <FieldError data-testid="email-error" />
      </Field>
      <field.Context error="That name is taken">
        <div mix={field.root()}>
          <label mix={field.label()}>User</label>
          <input.Context defaultValue="ada">
            <input mix={[input.root(), field.control()]} name="user" required />
          </input.Context>
          <p data-testid="user-error" mix={field.error()}>
            That name is taken
          </p>
        </div>
      </field.Context>
      <button>Sign up</button>
    </form>
  )
}

mount(
  <main>
    <MixinMenu />
    <ControlledMenu />
    <More />
    <Fields />
  </main>,
)
