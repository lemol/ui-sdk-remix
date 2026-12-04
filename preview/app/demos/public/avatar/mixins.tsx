import { clientEntry, css, on, type Handle } from "remix/component"
import { avatar } from "ui-sdk-remix/avatar"

// Pictures drawn as SVGs, so the demo loads without a network.
const picture = (from: string, to: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
  <rect width="64" height="64" fill="url(#g)"/>
  <circle cx="32" cy="26" r="11" fill="#fde68a"/>
  <path d="M12 64c2-14 10-20 20-20s18 6 20 20z" fill="#1e293b"/>
</svg>`)}`

const sources = [
  { label: "Blue", src: picture("#7dd3fc", "#6366f1") },
  { label: "Green", src: picture("#bbf7d0", "#059669") },
  // An image that can't be decoded, so the fallback takes its place.
  { label: "Broken", src: "data:image/png;base64,AAAA" },
]

const row = css({ display: "flex", alignItems: "center", gap: "1rem" })
const choice = css({ '&[aria-pressed="true"]': { textDecoration: "underline", textUnderlineOffset: "0.3em" } })

/** The image's loading status, read from the nearest avatar. */
function StatusText(handle: Handle) {
  return () => avatar.read(handle).state.loadingStatus
}

export const AvatarMixins = clientEntry(import.meta.url, function AvatarMixins(handle: Handle) {
  let src = sources[0]!.src
  let last = "none yet"

  return () => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
      <avatar.Context>
        <div mix={row}>
          <span
            mix={[
              avatar.root(),
              avatar.onLoadingStatusChange((event) => {
                last = `${event.value}, by ${event.reason}`
                handle.update()
              }),
            ]}
          >
            <img mix={avatar.image()} src={src} alt="Ada Lovelace" />
            <span mix={avatar.fallback()}>AL</span>
          </span>
          <div role="group" aria-label="Picture" style={{ display: "flex", gap: "0.25rem" }}>
            {sources.map((source) => (
              <button
                key={source.label}
                type="button"
                aria-pressed={source.src === src ? "true" : "false"}
                mix={[
                  choice,
                  on("click", () => {
                    src = source.src
                    handle.update()
                  }),
                ]}
              >
                {source.label}
              </button>
            ))}
          </div>
        </div>
        <p aria-live="polite" style={{ margin: 0 }}>
          Status: <code><StatusText /></code>
          <br />
          <small>Last change: {last}</small>
        </p>
      </avatar.Context>
    </div>
  )
})
