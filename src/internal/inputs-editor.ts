import type { TextEditorAdapter } from "@ui-sdk/core/token-input"
import { createContext } from "../primitive.tsx"

/** The editor a Token Input shares with a Trigger Menu inside it. */
export const EditorContext = createContext<TextEditorAdapter | undefined>("UiSdkEditor")
