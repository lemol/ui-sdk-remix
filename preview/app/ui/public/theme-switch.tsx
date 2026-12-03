import { clientEntry, type Handle } from "remix/component"
import { Toggle, ToggleGroup } from "ui-sdk-remix/toggle"

type Theme = "system" | "light" | "dark"

const icons: Record<Theme, string> = {
  system: "M2.5 3.5h11v7h-11zM6 13.5h4M8 10.5v3",
  light: "M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3 3l1 1M12 12l1 1M3 13l1-1M12 4l1-1",
  dark: "M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z",
}

function apply(theme: Theme) {
  const root = document.documentElement
  if (theme === "system") {
    delete root.dataset.theme
    localStorage.removeItem("theme")
  } else {
    root.dataset.theme = theme
    localStorage.setItem("theme", theme)
  }
}

/**
 * Light, dark, or the system's theme. The document applies the saved
 * choice before the first paint; this reads it once it hydrates.
 */
export const ThemeSwitch = clientEntry(import.meta.url, function ThemeSwitch(handle: Handle) {
  let theme: Theme = "system"
  handle.queueTask(() => {
    const saved = document.documentElement.dataset.theme
    if (saved === "light" || saved === "dark") {
      theme = saved
      handle.update()
    }
  })

  return () => (
    <ToggleGroup
      class="theme-switch"
      aria-label="Theme"
      value={[theme]}
      onValueChange={(value) => {
        const next = value[0] as Theme | undefined
        if (!next) return
        theme = next
        apply(theme)
        handle.update()
      }}
    >
      {(["system", "light", "dark"] as const).map((option) => (
        <Toggle key={option} value={option} aria-label={`${option[0]!.toUpperCase()}${option.slice(1)} theme`}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d={icons[option]} fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </Toggle>
      ))}
    </ToggleGroup>
  )
})
