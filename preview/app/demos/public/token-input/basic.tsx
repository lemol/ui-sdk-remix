import { clientEntry, type Handle } from "remix/component"
import {
  TokenInput,
  tokenInput,
  TokenInputToken,
  TokenInputTokenRemove,
  toLabel,
  type TokenInputValue,
} from "ui-sdk-remix/token-input"
import { triggerMenu } from "ui-sdk-remix/trigger-menu"

const people = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "grace", label: "Grace Hopper" },
  { value: "alan", label: "Alan Turing" },
  { value: "margaret", label: "Margaret Hamilton" },
]

const channels = [
  { value: "design", label: "design" },
  { value: "engineering", label: "engineering" },
  { value: "releases", label: "releases" },
]

/** The open trigger's data items that match, read from the menu content's state: core filters them. */
function Suggestions(handle: Handle) {
  return () =>
    (triggerMenu.read(handle).slotState("content").items as { value: string; label: string }[]).map((item) => (
      <triggerMenu.ItemContext key={item.value} value={item.value} label={item.label}>
        <div mix={triggerMenu.item()}>{item.label}</div>
      </triggerMenu.ItemContext>
    ))
}

/** A trigger menu on the token input's editor, which it reads from the token input around. */
function Mentions(handle: Handle) {
  return () => (
    <triggerMenu.Context
      editor={tokenInput.read(handle).api.editor}
      triggers={[
        { char: "@", type: "mention", items: people },
        { char: "#", type: "channel", items: channels },
      ]}
    >
      <div mix={triggerMenu.content()}>
        <div mix={triggerMenu.list()}>
          <Suggestions />
        </div>
      </div>
    </triggerMenu.Context>
  )
}

export const TokenInputDemo = clientEntry(import.meta.url, function TokenInputDemo(handle: Handle) {
  let sent: string[] = []

  return () => (
    <div>
      {/* The component, for renderToken: no mixin renders content into the hosts core makes for tokens. */}
      <TokenInput
        name="message"
        defaultValue={[
          "Hey ",
          { type: "mention", value: "ada", label: "Ada Lovelace" },
          ", can you review the release notes?",
        ]}
        onSubmit={(value: TokenInputValue) => {
          sent = [...sent, toLabel(value)]
          handle.update()
        }}
        renderToken={(token) => (
          <TokenInputToken>
            {token.type === "channel" ? "#" : "@"}
            {token.label}
            <TokenInputTokenRemove aria-label={`Remove ${token.label}`} />
          </TokenInputToken>
        )}
      >
        <div mix={tokenInput.editor({ placeholder: "Write a message…" })} aria-label="Message" />
        <Mentions />
      </TokenInput>
      <p>
        Type <kbd>@</kbd> to mention someone or <kbd>#</kbd> for a channel. <kbd>Enter</kbd> sends.
      </p>
      {sent.length > 0 && (
        <ul aria-label="Sent messages">
          {sent.map((message, index) => (
            <li key={index}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  )
})
