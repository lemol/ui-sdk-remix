import { accordion } from "../../../src/native/accordion.ts"
import { Button } from "../../../src/native/button.ts"
import { Checkbox } from "../../../src/native/checkbox.ts"
import { Input, Textarea } from "../../../src/native/input.ts"
import { Menu, MenuContent, MenuItem, MenuItems, MenuTrigger, menu } from "../../../src/native/menu.ts"
import { NumberInput } from "../../../src/native/number-input.ts"
import { Progress } from "../../../src/native/progress.ts"
import { Slider } from "../../../src/native/slider.ts"
import { Switch } from "../../../src/native/switch.ts"
import { collapsible } from "../../../src/native/collapsible.ts"
import { dialog } from "../../../src/native/dialog.ts"
import { popover } from "../../../src/native/popover.ts"
import { tooltip } from "../../../src/native/tooltip.ts"

/** Native parts rendered on a server and never hydrated: the page has no script. */
export default function StaticNative() {
  return () => (
    <main>
      <dialog.Context>
        <button mix={dialog.trigger()}>Open settings</button>
        <dialog mix={dialog.content()}>
          <h2 mix={dialog.title()}>Settings</h2>
          <p mix={dialog.description()}>Change how the app looks.</p>
          <button mix={dialog.close()}>Done</button>
        </dialog>
      </dialog.Context>
      <popover.Context>
        <button mix={popover.trigger()} style={{ position: "absolute", left: "300px", top: "100px", width: "120px", height: "30px" }}>
          Filters
        </button>
        <div mix={popover.content({ align: "start", sideOffset: 8 })} style={{ width: "200px", height: "100px", padding: "0", border: "0" }}>
          <h2 mix={popover.title()}>Filter by</h2>
          <button mix={popover.close()}>Apply</button>
        </div>
      </popover.Context>
      <tooltip.Context delay={50}>
        <button mix={tooltip.trigger()} style={{ position: "absolute", left: "300px", top: "300px", width: "120px", height: "30px" }}>
          Save
        </button>
        <div mix={tooltip.content({ sideOffset: 6 })} style={{ width: "80px", height: "24px", padding: "0", border: "0" }}>
          Saves it
        </div>
      </tooltip.Context>
      <collapsible.Context defaultOpen>
        <details data-testid="more" mix={collapsible.root()}>
          <summary mix={collapsible.trigger()}>More</summary>
          <div mix={collapsible.panel()}>More content</div>
        </details>
      </collapsible.Context>
      <collapsible.Context disabled>
        <details data-testid="off" mix={collapsible.root()}>
          <summary mix={collapsible.trigger()}>Off</summary>
          <div mix={collapsible.panel()}>Off content</div>
        </details>
      </collapsible.Context>
      <accordion.Context defaultValue={["a"]}>
        <div mix={accordion.root()}>
          {["a", "b"].map((value) => (
            <accordion.ItemContext key={value} value={value}>
              <details data-testid={`item-${value}`} mix={accordion.item()}>
                <summary mix={accordion.trigger()}>Item {value}</summary>
                <div mix={accordion.panel()}>Panel {value}</div>
              </details>
            </accordion.ItemContext>
          ))}
        </div>
      </accordion.Context>
      <form data-testid="form">
        <Checkbox aria-label="Agree" name="agree" defaultValue={true} />
        <Switch aria-label="Alerts" name="alerts" />
        <Input aria-label="Name" name="name" defaultValue="Ada" />
        <Textarea aria-label="Notes" name="notes" defaultValue="first" />
        <Slider aria-label="Volume" name="volume" min="0" max="100" defaultValue={30} />
        <Button type="reset">Reset</Button>
      </form>
      <form action="#acted" data-testid="actions">
        <Menu>
          <MenuTrigger>Actions</MenuTrigger>
          <MenuContent>
            <MenuItems>
              <MenuItem type="submit" name="action" value="rename">
                Rename
              </MenuItem>
              <MenuItem disabled>Archive</MenuItem>
              <a href="#deleted" mix={menu.item()}>
                Delete
              </a>
            </MenuItems>
          </MenuContent>
        </Menu>
        <NumberInput aria-label="Quantity" name="quantity" defaultValue={2} />
        <Progress aria-label="Uploading" value={3} max={12} />
      </form>
    </main>
  )
}
