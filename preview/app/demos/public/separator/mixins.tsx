import { clientEntry, css, type Handle } from "remix/component"
import { separator } from "ui-sdk-remix/separator"

const meta = css({
  display: "flex",
  alignItems: "center",
  gap: "0.75rem",
  margin: 0,
  fontSize: "0.875rem",
  color: "var(--ui-muted-foreground)",
})

const rule = css({ border: 0, margin: "0.75rem 0" })

export const SeparatorMixins = clientEntry(import.meta.url, function SeparatorMixins(_handle: Handle) {
  return () => (
    <article style={{ width: "min(100%, 24rem)" }}>
      <h4 style={{ margin: 0 }}>Shipping the Remix port</h4>
      <p style={{ margin: "0.25rem 0 0" }}>What changed when every part became a mixin.</p>
      <separator.Context>
        <hr mix={[rule, separator.root()]} />
      </separator.Context>
      <p mix={meta}>
        <span>Ada Lovelace</span>
        <separator.Context orientation="vertical" decorative>
          <span mix={separator.root()} />
        </separator.Context>
        <time dateTime="2026-12-03">Dec 3</time>
        <separator.Context orientation="vertical" decorative>
          <span mix={separator.root()} />
        </separator.Context>
        <span>4 min read</span>
      </p>
    </article>
  )
})
