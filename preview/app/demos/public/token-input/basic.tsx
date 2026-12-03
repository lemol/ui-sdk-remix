import { clientEntry, type Handle } from "remix/component"
import {
  TokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
  toLabel,
  type TokenInputValue,
} from "ui-sdk-remix/token-input"
import { TriggerMenu } from "ui-sdk-remix/trigger-menu"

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

export const TokenInputDemo = clientEntry(import.meta.url, function TokenInputDemo(handle: Handle) {
  let sent: string[] = []

  return () => (
    <div class="token-demo">
      <TokenInput
        name="message"
        defaultValue={["Hey ", { type: "mention", value: "ada", label: "Ada Lovelace" }, ", can you review the release notes?"]}
        onSubmit={(value: TokenInputValue) => {
          sent = [...sent, toLabel(value)]
          handle.update()
        }}
        renderToken={(token) => (
          <TokenInputToken class={`token token-${token.type}`}>
            {token.type === "channel" ? "#" : "@"}
            {token.label}
            <TokenInputTokenRemove class="token-remove" aria-label={`Remove ${token.label}`}>
              ×
            </TokenInputTokenRemove>
          </TokenInputToken>
        )}
      >
        <div class="token-input">
          <TokenInputEditor class="token-editor" aria-label="Message" />
        </div>
        <TriggerMenu
          triggers={[
            { char: "@", type: "mention", items: people },
            { char: "#", type: "channel", items: channels },
          ]}
        />
      </TokenInput>
      <p class="token-hint">
        Type <kbd>@</kbd> to mention someone or <kbd>#</kbd> for a channel. <kbd>Enter</kbd> sends.
      </p>
      {sent.length > 0 && (
        <ul class="token-sent" aria-label="Sent messages">
          {sent.map((message, index) => (
            <li key={index}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  )
})
