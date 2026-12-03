import type { RemixNode } from "remix/component"

/**
 * A small syntax highlighter for the code the docs show: TypeScript with
 * JSX, CSS and shell. Each token becomes a `<span class="tok-…">`, so
 * highlighted code renders on the server and needs no script.
 */
export type Language = "tsx" | "css" | "sh"

const rules: Record<Language, [string, RegExp][]> = {
  tsx: [
    ["comment", /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
    ["string", /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/y],
    ["plain", /=>|[<>]=|===?|!==?|&&|\|\||\?\?/y],
    ["tag", /<\/?(?=[A-Za-z>])[\w.]*|\/?>/y],
    ["keyword", /\b(?:import|from|export|const|let|var|function|return|if|else|type|interface|async|await|new|for|of|in|as|default|typeof|extends|satisfies)\b/y],
    ["literal", /\b(?:true|false|null|undefined|this)\b|\b\d[\d_.]*\b/y],
    ["attr", /[A-Za-z_][\w-]*(?==[{"'])/y],
    ["fn", /[A-Za-z_$][\w$]*(?=\()/y],
    ["type", /\b[A-Z][\w$]*/y],
    ["plain", /[A-Za-z_$][\w$]*|\s+|./y],
  ],
  css: [
    ["comment", /\/\*[\s\S]*?\*\//y],
    ["string", /"[^"\n]*"|'[^'\n]*'/y],
    ["attr", /\[[^\]\n]*\]/y],
    ["keyword", /@[\w-]+/y],
    ["property", /(?<=[{;\s])--?[\w-]+(?=\s*:)|(?<=[{;\s])[a-z-]+(?=\s*:(?!\w))/y],
    ["literal", /#[\da-fA-F]{3,8}\b|-?\b\d[\d.]*(?:%|[a-z]+)?/y],
    ["fn", /[\w-]+(?=\()/y],
    ["plain", /[\w-]+|\s+|./y],
  ],
  sh: [
    ["comment", /#[^\n]*/y],
    ["string", /"[^"\n]*"|'[^'\n]*'/y],
    ["fn", /(?<=^|\n)\s*[\w-]+/y],
    ["plain", /\S+|\s+/y],
  ],
}

/** Splits `code` into tokens, joining runs of plain text. */
export function tokenize(code: string, language: Language): [kind: string, text: string][] {
  const tokens: [string, string][] = []
  let index = 0
  while (index < code.length) {
    for (const [kind, rule] of rules[language]) {
      rule.lastIndex = index
      const match = rule.exec(code)
      if (match && match[0].length > 0) {
        const last = tokens[tokens.length - 1]
        if (kind === "plain" && last?.[0] === "plain") {
          last[1] += match[0]
        } else {
          tokens.push([kind, match[0]])
        }
        index += match[0].length
        break
      }
    }
  }
  return tokens
}

export function highlight(code: string, language: Language): RemixNode {
  return tokenize(code, language).map(([kind, text]) => (kind === "plain" ? text : <span class={`tok-${kind}`}>{text}</span>))
}

export function languageOf(file: string): Language {
  return file.endsWith(".css") ? "css" : file.endsWith(".sh") ? "sh" : "tsx"
}
