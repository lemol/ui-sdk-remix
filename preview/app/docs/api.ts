import { schemaOf } from "@ui-sdk/core/renderer"
import { partInfo } from "../../../src/primitive.tsx"

/**
 * A component's API reference, read from what the code already says: the
 * options and parts of each `@ui-sdk/core` primitive, the documentation
 * comments on core's types, and those on this package's own exports.
 */

const root = new URL("../../../", import.meta.url).pathname
const core = `${root}node_modules/@ui-sdk/core/dist/`

export type Field = { name: string; type: string; description: string; defaultValue?: string | undefined }

export type PartDoc = {
  /** The component's export name, like `SelectItem`. */
  name: string
  slot: string
  /** The part's `data-slot`, as core writes it. */
  dataSlot: string
  description: string
  props: Field[]
  state: Field[]
}

export type PrimitiveDoc = {
  /** The root component, like `Select`. */
  name: string
  /** The root's `data-slot`. */
  dataSlot: string
  description: string
  options: Field[]
  state: Field[]
  parts: PartDoc[]
}

export type ApiReference = {
  /** The entry's exports, components first. */
  components: string[]
  other: string[]
  primitives: PrimitiveDoc[]
  /** Components no primitive's slot accounts for, like helpers that render items from data. */
  extra: { name: string; description: string }[]
  /** The entry's mixin namespaces, like `tabs`, with the change listeners each has. */
  namespaces: { name: string; mixins: string[]; providers: string[]; listeners: { name: string; type: string }[] }[]
  /** What each component made by `createParts` is in mixins: its namespace, slot, tag and the slot's props. */
  mixinParts: Record<string, MixinPart>
}

export type MixinPart = {
  namespace: string
  slot: string
  tag: string | undefined
  /** The slot's own props, which go in the mixin's argument. */
  props: string[]
  /** For a root: its options, which go on the Context. */
  options?: string[]
  /** Whether parts inside read this slot's props, so it renders as its slot Context. */
  provided?: boolean
}

type Namespace = { primitive: unknown; Context: unknown; eventType(callback: string): string }

const isNamespace = (value: unknown): value is Namespace =>
  typeof value === "object" && value !== null && "primitive" in value && "Context" in value

const pascal = (name: string) => name.replace(/(^|-)(\w)/g, (_, __, char: string) => char.toUpperCase())

/** Cleans a `/** … *\/` comment's text: one paragraph, and its `@defaultValue`. */
function readComment(raw: string): { text: string; defaultValue?: string | undefined } {
  const lines = raw
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, "").trim())
  const text: string[] = []
  let defaultValue: string | undefined
  for (const line of lines) {
    const tag = line.match(/^@(\w+)\s*(.*)$/)
    if (tag) {
      if (tag[1] === "defaultValue") defaultValue = tag[2]
      continue
    }
    text.push(line)
  }
  const joined = text
    .join(" ")
    .replace(/\s*@(?:stable|experimental|beta|internal|public|deprecated)\b/g, "")
    .replace(/\s+/g, " ")
    .trim()
  return { text: joined, defaultValue }
}

/** Every `type Name = … { … };` block in some `.d.ts` text, by name, with its fields. */
function readTypes(source: string): Map<string, Field[]> {
  const types = new Map<string, Field[]>()
  const block = /^type (\w+)(?:<[^\n]*?>)? = [^\n{]*\{\n([\s\S]*?)\n\};?$/gm
  for (const [, name, body] of source.matchAll(block)) {
    types.set(name!, readFields(body!))
  }
  return types
}

function readFields(body: string): Field[] {
  const fields: Field[] = []
  const lines = body.split("\n")
  let comment: string | undefined
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index]!
    if (/^ {4}\/\*\*/.test(line)) {
      const start = index
      while (!lines[index]!.includes("*/")) index++
      comment = lines
        .slice(start, index + 1)
        .join("\n")
        .replace(/^\s*\/\*\*/, "")
        .replace(/\*\/\s*$/, "")
      continue
    }
    const field = line.match(/^ {4}(?:readonly )?([\w$]+)(\??): (.*)$/)
    if (field) {
      let type = field[3]!.trim()
      type = type.endsWith(";") ? type.slice(0, -1) : `${type}…`
      const { text, defaultValue } = readComment(comment ?? "")
      fields.push({ name: field[1]!, type, description: text, defaultValue })
    }
    if (!/^ {4}\S/.test(line) || field) comment = undefined
  }
  return fields
}

async function readDts(directory: string): Promise<string> {
  const glob = new Bun.Glob("**/*.d.ts")
  const texts: string[] = []
  if (!(await Bun.file(directory).exists()) && !(await import("node:fs")).existsSync(directory)) return ""
  for await (const file of glob.scan(directory)) {
    texts.push(await Bun.file(`${directory}/${file}`).text())
  }
  return texts.join("\n")
}

/**
 * The `.d.ts` of core's `./<name>` export and the component files it imports,
 * not the whole folder: some folders hold several entries, like date-input's,
 * which also holds time-input.
 */
async function readEntryDts(name: string): Promise<string> {
  const pkg = await Bun.file(`${core}../package.json`).json()
  const types: string | undefined = pkg.exports[`./${name}`]?.types
  if (!types) return ""
  const seen = new Set<string>()
  const texts: string[] = []
  const visit = async (file: string) => {
    if (seen.has(file) || !file.includes("/dist/components/")) return
    seen.add(file)
    const source = Bun.file(file)
    if (!(await source.exists())) return
    const text = await source.text()
    texts.push(text)
    for (const [, specifier] of text.matchAll(/from "(\.{1,2}\/[^"]+)\.js"/g)) {
      await visit(new URL(`${specifier}.d.ts`, `file://${file}`).pathname)
    }
  }
  await visit(new URL(types, `file://${core}../`).pathname)
  return texts.join("\n")
}

let foundation: Promise<Map<string, Field[]>> | undefined

/** Fields from core's shared types, such as positioning and portals, by field name. */
function foundationFields(): Promise<Map<string, Field>> {
  foundation ??= readDts(`${core}foundation`).then(readTypes)
  return foundation.then((types) => {
    const byName = new Map<string, Field>()
    for (const fields of types.values()) {
      for (const field of fields) {
        if (!byName.has(field.name) && field.description) byName.set(field.name, field)
      }
    }
    return byName
  })
}

/** Documentation comments on the package's own exports, by name. */
async function exportComments(slug: string, file: string): Promise<Map<string, string>> {
  const source = await Bun.file(`${root}${file}`).text()
  const comments = new Map<string, string>()
  const pattern = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export\s+(?:const|function|class|type)\s+(\w+)/g
  for (const [, comment, name] of source.matchAll(pattern)) {
    comments.set(name!, readComment(comment!).text)
  }
  void slug
  return comments
}

/**
 * Where an entry's primitives don't follow the usual names: the core module
 * they come from, and the component a primitive or one of its slots renders
 * as, when it isn't the primitive's name or the primitive's name and the slot's.
 */
const coreModules: Record<string, string> = { textarea: "input", "alert-dialog": "dialog" }
const primitiveNames: Record<string, string> = { switchPrimitive: "Switch", otpInput: "OTPInput" }
const slotNames: Record<string, Record<string, string>> = {
  radioGroup: { group: "", root: "Radio", indicator: "RadioIndicator" },
}

const kinds: Record<string, string> = { boolean: "boolean", string: "string", number: "number", callback: "function" }

export async function apiReference(slug: string): Promise<ApiReference | undefined> {
  const pkg = await Bun.file(`${root}package.json`).json()
  const file: string | undefined = pkg.exports[`./${slug}`]
  if (!file) return undefined
  const entry: Record<string, unknown> = await import(`${root}${file}`)
  const names = Object.keys(entry)
  const components = names.filter((name) => /^[A-Z]/.test(name) && typeof entry[name] === "function")
  const namespaceNames = names.filter((name) => isNamespace(entry[name]))
  const other = names.filter((name) => !components.includes(name) && !namespaceNames.includes(name))
  const namespaces = namespaceNames.map((name) => {
    const namespace = entry[name] as Namespace
    const listeners = Object.keys(namespace)
      .filter((key) => /^on[A-Z]/.test(key))
      .map((key) => ({ name: key, type: namespace.eventType(key) }))
    const mixins = Object.keys(namespace).filter(
      (key) => /^[a-z]/.test(key) && !/^on[A-Z]/.test(key) && !["primitive", "read", "eventType"].includes(key),
    )
    // Only the providers a part inside needs: slots whose props another slot reads.
    const slots = (schemaOf(namespace.primitive as never) as { slots: Record<string, Record<string, unknown>> }).slots
    const read = new Set(
      Object.values(slots).flatMap((props) =>
        Object.values(props).flatMap((spec) =>
          typeof spec === "object" && spec !== null && "from" in spec ? [String((spec as { from: string }).from).split(".")[0]!] : [],
        ),
      ),
    )
    const pascalSlot = (slot: string) => slot.replace(/(^|-)(\w)/g, (_, __, char: string) => char.toUpperCase())
    const providers = [...read].map((slot) => `${pascalSlot(slot)}Context`)
    return { name, mixins, providers, listeners }
  })
  const mixinParts: Record<string, MixinPart> = {}
  for (const name of components) {
    const info = partInfo(entry[name])
    const namespace = namespaceNames.find((ns) => (entry[ns] as Namespace).primitive === info?.primitive)
    if (!info || !namespace) continue
    const schema = schemaOf(info.primitive as never) as { options: object; slots: Record<string, object> }
    const provided = Object.values(schema.slots).some((props) =>
      Object.values(props as Record<string, unknown>).some(
        (spec) => typeof spec === "object" && spec !== null && "from" in spec && String((spec as { from: string }).from).split(".")[0] === info.slot,
      ),
    )
    mixinParts[name] = { namespace, slot: info.slot, tag: info.tag, props: Object.keys(schema.slots[info.slot] ?? {}), provided }
  }
  // A root that renders no element is the namespace's Context itself.
  for (const ns of namespaceNames) {
    const namespace = entry[ns] as Namespace
    for (const name of components) {
      if (entry[name] === namespace.Context) {
        const schema = schemaOf(namespace.primitive as never) as { options: object }
        mixinParts[name] = { namespace: ns, slot: "root", tag: undefined, props: [], options: Object.keys(schema.options) }
      }
    }
  }
  for (const part of Object.values(mixinParts)) {
    if (part.slot === "root" && !part.options) {
      const primitive = (entry[part.namespace] as Namespace).primitive
      part.options = Object.keys((schemaOf(primitive as never) as { options: object }).options)
    }
  }
  const comments = await exportComments(slug, file)

  let primitives: PrimitiveDoc[] = []
  let coreModule: Record<string, unknown> | undefined
  try {
    coreModule = await import(`@ui-sdk/core/${coreModules[slug] ?? slug}`)
  } catch {}
  if (coreModule) {
    const types = readTypes(await readEntryDts(coreModules[slug] ?? slug))
    const shared = await foundationFields()
    const describe = (field: Field): Field => {
      if (field.description) return field
      const fallback = shared.get(field.name)
      return fallback ? { ...fallback, type: field.type || fallback.type } : field
    }
    // Option fields from any `…Options` type of the component, then any other type.
    const optionFields = new Map<string, Field>()
    for (const [name, fields] of types) {
      if (!name.endsWith("Options")) continue
      for (const field of fields) if (!optionFields.has(field.name) || !optionFields.get(field.name)!.description) optionFields.set(field.name, field)
    }

    for (const [key, value] of Object.entries(coreModule)) {
      if (key.startsWith("create") || typeof value !== "object" && typeof value !== "function") continue
      let schema: ReturnType<typeof schemaOf>
      try {
        schema = schemaOf(value as never)
      } catch {
        continue
      }
      if (!schema?.slots || !schema.options) continue
      const prefix = primitiveNames[key] ?? pascal(key)
      // Core writes `data-slot` from the primitive's own name: the name for its root, and name-slot for the rest.
      const coreName: string = (value as { name?: string }).name ?? key
      const renamed = slotNames[key] ?? {}
      // The component each slot renders as; the root slot is the primitive's own component.
      const partName = (slot: string) => renamed[slot] ?? (slot === "root" ? "" : prefix + pascal(slot))
      if (!components.includes(prefix) && !Object.keys(schema.slots).some((slot) => components.includes(partName(slot)))) continue

      const options = Object.entries(schema.options as Record<string, string>)
        .filter(([name]) => name !== "debug")
        .map(([name, kind]) => describe(optionFields.get(name) ?? { name, type: kinds[kind] ?? "unknown", description: "" }))

      const parts: PartDoc[] = []
      for (const [slot, props] of Object.entries(schema.slots as Record<string, Record<string, unknown>>)) {
        const name = partName(slot)
        if (!name || !components.includes(name)) continue
        const documented = types.get(`${name}Props`) ?? []
        const propFields = Object.keys(props).map((prop) => describe(documented.find((field) => field.name === prop) ?? { name: prop, type: "", description: "" }))
        parts.push({ name, slot, dataSlot: slot === "root" ? coreName : `${coreName}-${slot}`, description: comments.get(name) ?? "", props: propFields, state: types.get(`${name}State`) ?? [] })
      }
      primitives.push({
        name: prefix,
        // A primitive whose own component renders another slot, like RadioGroup's group, has that slot's.
        dataSlot: Object.entries(renamed).find(([, name]) => name === "")?.[0]?.replace(/^/, `${coreName}-`) ?? coreName,
        description: comments.get(prefix) ?? "",
        options,
        state: types.get(`${prefix}State`) ?? [],
        parts,
      })
    }
  }
  primitives = primitives.filter((primitive) => components.includes(primitive.name) || primitive.parts.length > 0)
  const covered = new Set(primitives.flatMap((primitive) => [primitive.name, ...primitive.parts.map((part) => part.name)]))
  const extra = components.filter((name) => !covered.has(name)).map((name) => ({ name, description: comments.get(name) ?? "" }))
  return { components, other, primitives, extra, namespaces, mixinParts }
}

/**
 * A composition written with components, like `<Tabs><TabsTab value="…" /></Tabs>`,
 * written with mixins instead, or undefined when it uses a component that
 * isn't a part, like a helper that renders items from data.
 *
 * A root becomes the namespace's Context, around the root's element when it
 * has one. A slot whose props the parts inside read, like an accordion's
 * item, becomes its slot Context around its element, so they find them.
 */
export function mixinComposition(composition: string, parts: Record<string, MixinPart>): string | undefined {
  const out: string[] = []
  const open: { closers: string[]; extra: number }[] = []
  let extra = 0
  const camel = (slot: string) => slot.replace(/-(\w)/g, (_, char: string) => char.toUpperCase())
  const pascal = (slot: string) => slot.replace(/(^|-)(\w)/g, (_, __, char: string) => char.toUpperCase())
  for (const line of composition.split("\n")) {
    const match = line.match(/^(\s*)<(\/?)([A-Z]\w*)([^>]*?)(\/?)>\s*$/)
    if (!match) {
      if (/<[A-Z]/.test(line)) return undefined
      out.push(" ".repeat(extra) + line)
      continue
    }
    const [, indent, closing, name, rawAttrs, selfClosing] = match
    const part = parts[name!]
    if (!part) return undefined
    if (closing) {
      const frame = open.pop()
      if (!frame) return undefined
      extra = frame.extra
      frame.closers.forEach((closer, depth) => out.push(`${" ".repeat(extra)}${indent}${"  ".repeat(frame.closers.length - 1 - depth)}${closer}`))
      continue
    }
    const attrs = [...rawAttrs!.matchAll(/(\w+)=("[^"]*"|\{[^}]*\})/g)].map(([, key, value]) => ({ key: key!, value: value! }))
    const written = (keys: string[], keep: boolean) =>
      attrs.filter((attr) => keys.includes(attr.key) === keep).map((attr) => ` ${attr.key}=${attr.value}`).join("")
    const args = (keys: string[]) => {
      const given = attrs.filter((attr) => keys.includes(attr.key))
      return given.length
        ? `{ ${given.map((attr) => `${attr.key}: ${attr.value.startsWith("{") ? attr.value.slice(1, -1) : attr.value}`).join(", ")} }`
        : ""
    }
    const isRoot = part.slot === "root"
    const wrapper = isRoot
      ? { tag: `${part.namespace}.Context`, attrs: written(part.options ?? [], true) }
      : part.provided && !selfClosing
        ? { tag: `${part.namespace}.${pascal(part.slot)}Context`, attrs: written(part.props, true) }
        : undefined
    const own = [...(isRoot ? (part.options ?? []) : []), ...part.props]
    const element = part.tag
      ? `<${part.tag} mix={${part.namespace}.${camel(part.slot)}(${wrapper && !isRoot ? "" : args(part.props)})}${written(own, false)}`
      : undefined
    const pad = " ".repeat(extra) + indent
    const lines = [wrapper && `<${wrapper.tag}${wrapper.attrs}>`, element && `${element}${selfClosing && !wrapper ? " />" : ">"}`].filter(
      (opened): opened is string => !!opened,
    )
    const closers = [element && `</${part.tag}>`, wrapper && `</${wrapper.tag}>`].filter((closer): closer is string => !!closer)
    lines.forEach((opened, depth) => out.push(`${pad}${"  ".repeat(depth)}${opened}`))
    if (selfClosing) {
      if (wrapper) {
        closers.forEach((closer, depth) => out.push(`${pad}${"  ".repeat(closers.length - 1 - depth)}${closer}`))
      }
      continue
    }
    open.push({ closers, extra })
    extra += 2 * (lines.length - 1)
  }
  return out.join("\n")
}
