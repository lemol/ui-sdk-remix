import { preferencesScript, type PreferenceLike } from "@ui-sdk/core"
import { ref, unsafeHTML, type Handle, type Props, type RemixNode } from "remix/component"

/** Props of `Preferences`. @experimental */
export type PreferencesProps = Omit<Props<"div">, "children"> & {
  /** The preferences to show, from `createPreference` or `createColorScheme`. */
  preferences: readonly PreferenceLike[]
  /** The nonce your Content Security Policy gives inline scripts. */
  nonce?: string
  children?: RemixNode
}

const onServer = typeof document === "undefined"

/** A preference's value as the page shows it: the saved one in a browser, and the default on a server. */
const valueOf = (preference: PreferenceLike) => (onServer ? preference.initialState.value : preference.get().value)

function show(list: readonly PreferenceLike[], element: Element | undefined) {
  for (const preference of list) {
    ;(preference.global ? document.documentElement : element)?.setAttribute(preference.attribute, preference.get().value)
  }
}

/**
 * Shows preferences on `data-*` attributes, so CSS styles by them from the
 * first paint: global ones on `<html>`, the rest on its own element, which
 * has `display: contents`. On a server it renders one inline script as its
 * first child, which puts every saved value on its attribute as the page
 * loads, before hydration. In the browser it renders the saved values, so
 * hydrating doesn't put the defaults back for a moment.
 * @experimental
 */
export function Preferences(handle: Handle<PreferencesProps>) {
  let element: Element | undefined
  // The script is only for the server's HTML. The first browser render keeps
  // it, so hydration matches, and the next one drops it: it has already run.
  let scripted = true
  let watched: readonly PreferenceLike[] = []
  let stops: (() => void)[] = []
  const capture = ref((node: Element) => {
    element = node
  })
  handle.signal.addEventListener("abort", () => stops.forEach((stop) => stop()), { once: true })
  const watch = (list: readonly PreferenceLike[]) => {
    const same = list.length === watched.length && list.every((preference, index) => preference === watched[index])
    if (same) {
      return
    }
    watched = list
    stops.forEach((stop) => stop())
    stops = list.map((preference) =>
      preference.subscribe(() => {
        show(list, element)
        handle.update()
      }),
    )
  }
  return () => {
    const { preferences, nonce, children, style, mix, ...props } = handle.props
    handle.queueTask(() => {
      watch(preferences)
      show(preferences, element)
      if (scripted) {
        scripted = false
        handle.update()
      }
    })
    const attributes: Record<string, string> = {}
    for (const preference of preferences) {
      if (!preference.global) {
        attributes[preference.attribute] = valueOf(preference)
      }
    }
    const own = Array.isArray(mix) ? mix : mix ? [mix] : []
    return (
      <div
        data-slot="preferences"
        {...attributes}
        {...(props as Props<"div">)}
        mix={[...own, capture]}
        style={typeof style === "object" && style ? { display: "contents", ...style } : `display:contents;${style ?? ""}`}
      >
        {scripted ? (
          <script nonce={nonce} innerHTML={unsafeHTML(preferencesScript(preferences))} />
        ) : null}
        {children}
      </div>
    )
  }
}

/**
 * Reads a preference's state, like `{ value: "dark" }`, or a color scheme's,
 * and renders the component again when it changes. Call it in setup and the
 * function it returns in render. A server reads the default.
 * @experimental
 */
export function usePreference<State>(
  handle: Handle<any, any>,
  preference: { get: () => State; initialState: State; subscribe: (listener: () => void) => () => void },
): () => State {
  handle.queueTask(() => {
    if (!handle.signal.aborted) {
      handle.signal.addEventListener("abort", preference.subscribe(() => handle.update()), { once: true })
    }
  })
  return () => (onServer ? preference.initialState : preference.get())
}
