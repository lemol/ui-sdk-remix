import { createAsyncOptions } from "@ui-sdk/core/async-options"
import type { AsyncOptionsContext, AsyncOptionsOptions, AsyncOptionsState } from "@ui-sdk/core/async-options"
import type { Handle } from "remix/component"

/** What `useAsyncOptions` returns: the loader's state, read in render, and its methods. */
export type AsyncOptionsHandle<Item> = AsyncOptionsState<Item> & {
  setQuery(next: string, details?: { immediate?: boolean }): void
  reload(): void
  loadMore(): void
}

/**
 * Loads options as a query changes, for Combobox, Autocomplete and Select.
 * Call it in setup; read its state in render, and the component renders again
 * whenever it changes. Loading starts in the browser, never on a server, and
 * in-flight loads are cancelled when the component goes.
 * @stable
 */
export function useAsyncOptions<Item>(
  handle: Handle<any, any>,
  load: (query: string, context: AsyncOptionsContext) => Promise<Item[] | { items: Item[]; hasMore?: boolean }>,
  options?: AsyncOptionsOptions,
): AsyncOptionsHandle<Item> {
  const helper = createAsyncOptions<Item>(load as never, { ...options, immediate: false } as never)
  const initial = helper.getState()
  let started = false
  handle.queueTask((signal) => {
    if (signal.aborted) {
      return
    }
    const unsubscribe = helper.subscribe(() => handle.update())
    handle.signal.addEventListener(
      "abort",
      () => {
        unsubscribe()
        helper.cancel()
      },
      { once: true },
    )
    const { status, items } = helper.getState()
    if (options?.immediate && status === "idle" && !items.length) {
      started = true
      helper.reload()
    }
  })
  const state = () => {
    const current = helper.getState()
    // Until it starts, an immediate load shows as loading, so nothing says "no match" first.
    return options?.immediate && !started && current === initial ? { ...current, status: "loading" as const } : current
  }
  return new Proxy({} as AsyncOptionsHandle<Item>, {
    get(_, key) {
      if (key === "setQuery") return helper.setQuery
      if (key === "reload") return helper.reload
      if (key === "loadMore") return helper.loadMore
      return (state() as Record<PropertyKey, unknown>)[key]
    },
  })
}

export { createAsyncOptions } from "@ui-sdk/core/async-options"
export type * from "@ui-sdk/core/async-options"
