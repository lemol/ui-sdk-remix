import { clientEntry } from "remix/component"
import { avatar } from "ui-sdk-remix/avatar"

// A portrait drawn as an SVG, so the demo loads without a network.
const portrait = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#6366f1"/></linearGradient></defs>
  <rect width="64" height="64" fill="url(#g)"/>
  <circle cx="32" cy="26" r="11" fill="#fde68a"/>
  <path d="M12 64c2-14 10-20 20-20s18 6 20 20z" fill="#1e293b"/>
</svg>`)}`

// An image that can't be decoded, to show the fallback taking its place.
const broken = "data:image/png;base64,AAAA"

export const AvatarDemo = clientEntry(import.meta.url, function AvatarDemo() {
  // Each avatar is its own instance, so each has its own `avatar.Context`.
  return () => (
    <div style={{ display: "flex", gap: "1rem" }}>
      <avatar.Context>
        <span mix={avatar.root()}>
          <img mix={avatar.image()} src={portrait} alt="Ada Lovelace" />
          <span mix={avatar.fallback()}>AL</span>
        </span>
      </avatar.Context>
      <avatar.Context>
        <span mix={avatar.root()}>
          <img mix={avatar.image()} src={broken} alt="Grace Hopper" />
          <span mix={avatar.fallback()}>GH</span>
        </span>
      </avatar.Context>
      <avatar.Context>
        <span mix={avatar.root()}>
          <span mix={avatar.fallback()} aria-label="Unknown user">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="5.5" r="3" fill="currentColor" />
              <path d="M2.5 15c.5-3.5 2.8-5 5.5-5s5 1.5 5.5 5z" fill="currentColor" />
            </svg>
          </span>
        </span>
      </avatar.Context>
    </div>
  )
})
