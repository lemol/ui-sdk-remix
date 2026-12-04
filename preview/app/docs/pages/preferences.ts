import { PreferencesDemo } from "../../demos/public/preferences/basic.tsx"
import { inline } from "../../ui/inline.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "preferences/preferences.css",
  examples: [
    {
      title: "Basic",
      description: inline(
        "Two preferences from `createPreference`, kept in local storage. `Preferences` puts them on `data-density` and `data-text-size`, which the stylesheet reads. Each choice is a `toggleGroup.Context`, and each toggle in it a `toggle.Context` whose `group` option hands it the group's api, read with `toggleGroup.read(handle)`. Reload the page: the server renders the defaults, and an inline script applies the saved values before the first paint.",
      ),
      component: PreferencesDemo,
      file: "preferences/basic.tsx",
    },
  ],
  composition: `<Preferences preferences={[density, textSize]}>
  …
</Preferences>`,
  notes: [
    "`usePreference(handle, preference)` takes the component's handle, as hooks do in this package: call it in setup, and the function it returns in render. React's `usePreference(preference)` returns the state directly.",
    "A preference with `global: true` goes on `<html>`, like a color scheme from `createColorScheme`. This demo keeps its preferences local, so it doesn't change the site's theme.",
  ],
})
