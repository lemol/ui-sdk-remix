import {
  tokenInput as tokenInputPrimitive,
  type Token,
  type TokenInputEditorState,
  type TokenInputOptions,
  type TokenInputTokenState,
} from "@ui-sdk/core/token-input"
import { renderStaticHtml, renderVersion } from "@ui-sdk/core/renderer"
import { createRoot, unsafeHTML, type Handle, type RemixNode } from "remix/component"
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
  type PrimitiveHandle,
} from "./primitive.tsx"

/**
 * The token input, the Remix way: `tokenInput.Context` owns the behavior, each part is a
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

/**
 * Keeps a Remix root in each element the editor made for a token, rendering
 * `renderToken` there: what a portal does in React. The roots read the
 * token input through the context the component around them gives.
 */
function syncTokenRoots(
  handle: Handle<any, any>,
  owner: PrimitiveHandle<typeof tokenInputPrimitive>,
  roots: Map<HTMLElement, ReturnType<typeof createRoot>>,
  renderToken: ((token: Token) => RemixNode) | undefined,
) {
  const hosts: Host[] = renderToken ? owner.api.internal.hosts() : []
  const live = new Set(hosts.map(({ host }) => host))
  for (const [host, root] of roots) {
    if (!live.has(host)) {
      root.dispose()
      roots.delete(host)
    }
  }
  for (const { id, token, host } of hosts) {
    let root = roots.get(host)
    if (!root) {
      root = createRoot(host, { getContext: (type) => handle.context.get(type as never) })
      roots.set(host, root)
    }
    root.render(
      <HandleScope handle={owner}>
        <TokenContext.Provider value={id}>{renderToken!(token)}</TokenContext.Provider>
      </HandleScope>,
    )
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
  const roots = new Map<HTMLElement, ReturnType<typeof createRoot>>()
  let version: unknown
  let subscribed = false
  handle.signal.addEventListener(
    "abort",
    () => {
      roots.forEach((root) => root.dispose())
      roots.clear()
    },
    { once: true },
  )
  return () => {
    const { children, renderToken, name } = handle.props
    const field = FieldContext.get(handle)
    handle.queueTask(() => {
      if (handle.signal.aborted) {
        return
      }
      owner.api.internal.setCustom(!!renderToken)
      if (!subscribed) {
        subscribed = true
        const unsubscribe = owner.instance.subscribe(() => {
          const next = renderVersion(owner.instance)
          if (next !== version) {
            version = next
            syncTokenRoots(handle, owner, roots, handle.props.renderToken)
          }
        })
        handle.signal.addEventListener("abort", unsubscribe, { once: true })
      }
      version = renderVersion(owner.instance)
      syncTokenRoots(handle, owner, roots, renderToken)
    })
    const submits = name ?? field?.name
    return (
      <HandleScope handle={owner}>
        <EditorContext.Provider value={owner.api.editor}>
          {children}
          {submits && <textarea mix={defaultValueMixin(owner.instance.part("form-input", {}))} />}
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
