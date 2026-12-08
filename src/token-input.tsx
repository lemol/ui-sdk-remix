import {
  tokenInput as tokenInputPrimitive,
  type Token,
  type TokenInputEditorState,
  type TokenInputOptions,
  type TokenInputTokenState,
} from "@ui-sdk/core/token-input"
import { renderStaticHtml, renderVersion } from "@ui-sdk/core/renderer"
import { Portal, unsafeHTML, type Handle, type RemixNode } from "remix/component"
import { FieldContext, useFieldControl, withMix } from "./internal/field-context.ts"
import { EditorContext } from "./internal/inputs-editor.ts"
import { defaultValueMixin } from "./internal/inputs-shared.tsx"
import { createMixins,
  createContext,
  HandleScope,
  nearest,
  PartView,
  usePrimitive,
  type PartProps,
} from "./primitive.tsx"

/**
 * The token input: `tokenInput.Context` owns the behavior, each part is a
 * mixin on an element you write, and changes are DOM events. The components
 * below render the same behavior. @stable
 */
export const tokenInput = createMixins(tokenInputPrimitive)

const TokenContext = createContext<string | null>("UiSdkToken")

function useTokenId(handle: Handle<any, any>, part: string): string {
  const id = TokenContext.get(handle)
  if (!id) {
    throw new Error(`<${part}> must be used inside renderToken.`)
  }
  return id
}

export type TokenInputProps = TokenInputOptions & {
  children?: RemixNode
  /**
   * Renders a token's content, like a chip with an avatar, inside the element
   * the editor keeps for it. Use `TokenInputToken` and `TokenInputTokenRemove` in it.
   */
  renderToken?: (token: Token) => RemixNode
}

type Host = { id: string; token: Token; host: HTMLElement }

const sameHosts = (a: Host[], b: Host[]) =>
  a.length === b.length && a.every((host, index) => host.host === b[index]!.host && host.token === b[index]!.token)

/**
 * Renders `renderToken` into the element the editor keeps for each token,
 * through a portal, and again when the tokens change.
 */
function Tokens(handle: Handle<{ renderToken: (token: Token) => RemixNode }>) {
  let hosts: Host[] = []
  let version: unknown
  let subscribed = false
  const update = () => queueMicrotask(() => !handle.signal.aborted && void handle.update())
  return () => {
    const owner = nearest(handle, tokenInputPrimitive)!
    const { renderToken } = handle.props
    hosts = owner.api.internal.hosts()
    handle.queueTask(() => {
      if (handle.signal.aborted) {
        return
      }
      if (!subscribed) {
        subscribed = true
        const unsubscribe = owner.instance.subscribe(() => {
          const next = renderVersion(owner.instance)
          if (next !== version) {
            version = next
            update()
          }
        })
        handle.signal.addEventListener("abort", unsubscribe, { once: true })
      }
      version = renderVersion(owner.instance)
      // The editor makes its tokens' elements as it joins the page, after this render.
      if (!sameHosts(hosts, owner.api.internal.hosts())) {
        update()
      }
    })
    return hosts.map(({ id, token, host }) => (
      <Portal key={id} container={host}>
        <TokenContext.Provider value={id}>{renderToken(token)}</TokenContext.Provider>
      </Portal>
    ))
  }
}

/**
 * A text editor that holds tokens, like mentions or tags, between its text.
 * Typing, pasting, copying, undo and deleting all treat a token as one
 * character. Renders no element of its own: put a `TokenInputEditor`
 * inside. Submits its text with its form, and joins a Field.
 * @stable
 */
export function TokenInput(handle: Handle<TokenInputProps>) {
  const owner = usePrimitive(handle, tokenInputPrimitive, () => {
    const { children: _children, renderToken: _render, ...options } = handle.props
    const field = FieldContext.get(handle)
    return {
      ...options,
      name: options.name ?? field?.name,
      disabled: options.disabled || field?.disabled,
    } as never
  })
  return () => {
    const { children, renderToken, name } = handle.props
    const field = FieldContext.get(handle)
    handle.queueTask(() => !handle.signal.aborted && owner.api.internal.setCustom(!!renderToken))
    const submits = name ?? field?.name
    return (
      <HandleScope handle={owner}>
        <EditorContext.Provider value={owner.api.editor}>
          {children}
          {submits && <textarea mix={defaultValueMixin(owner.instance.part("form-input", {}))} />}
          {renderToken && <Tokens renderToken={renderToken} />}
        </EditorContext.Provider>
      </HandleScope>
    )
  }
}

/**
 * The editable text, a `contenteditable` element. Inside a Field it takes
 * the field's id and label.
 * @stable
 */
export function TokenInputEditor(handle: Handle<PartProps<"div", TokenInputEditorState> & { placeholder?: string }>) {
  const view = new PartView(handle, "editor")
  let html: ReturnType<typeof unsafeHTML> | undefined
  return () => {
    const owner = nearest(handle, tokenInputPrimitive)
    if (!owner) {
      throw new Error("<TokenInputEditor> must be used inside <TokenInput>.")
    }
    // Rendered once: from then on the editor owns its content.
    html ??= unsafeHTML(renderStaticHtml(owner.state.value, owner.api.internal.describe))
    const field = useFieldControl(handle)
    const { placeholder, ...props } = handle.props
    return view.render(
      owner,
      { placeholder },
      { ...props, innerHTML: html, mix: withMix(props.mix, field?.mix(props)) },
      "div",
    )
  }
}

/** A token's element inside `renderToken`, with its selected and pending states. @stable */
export function TokenInputToken(handle: Handle<PartProps<"span", TokenInputTokenState>>) {
  const view = new PartView(handle, "token")
  return () => {
    const id = useTokenId(handle, "TokenInputToken")
    return view.render(nearest(handle, tokenInputPrimitive)!, { id, token: id }, handle.props, "span")
  }
}

/** Removes its token when pressed, inside `renderToken`. @stable */
export function TokenInputTokenRemove(handle: Handle<PartProps<"span", TokenInputTokenState>>) {
  const view = new PartView(handle, "token-remove")
  return () => {
    const id = useTokenId(handle, "TokenInputTokenRemove")
    return view.render(nearest(handle, tokenInputPrimitive)!, { id, token: id }, handle.props, "span")
  }
}

export { createTokenInputController, defaultCodec, fromText, toLabel, toText } from "@ui-sdk/core/token-input"
export type * from "@ui-sdk/core/token-input"
