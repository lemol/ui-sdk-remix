import pkg from "../../../package.json" with { type: "json" }

/** The package's source, and where it installs from until it's on npm. */
export const repository = "https://github.com/lemol/ui-sdk-remix"

const packages = `github:lemol/ui-sdk-remix @ui-sdk/core@${pkg.peerDependencies["@ui-sdk/core"]} remix`

/**
 * The install commands, for the preview's pages and the docs `bun run docs`
 * writes. npm 12 installs a Git dependency only when `--allow-git` lets it.
 */
export const installCommands = [
  `bun add ${packages}`,
  "# or",
  `npm install --allow-git=root ${packages}`,
  "# or",
  `pnpm add ${packages}`,
].join("\n")
