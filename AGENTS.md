# AGENTS.md — ui-sdk-remix

UI SDK for Remix 3, built on `@ui-sdk/core`. Core owns the behavior; this
package only renders it with Remix components and mixins.

Read `node_modules/remix/INDEX.md` to learn Remix 3 before changing anything.

Use Bun for everything: `bun install`, `bun test`, `bun run <script>`.
`bun run check` runs the exports check, typecheck and tests.

## Where things are

- `src/<component>.ts(x)`: one public entry per component, exported as
  `ui-sdk-remix/<component>`. Its core counterpart is
  `@ui-sdk/core/<component>`.
- `src/primitive.tsx`: the bridge from a core primitive to Remix.
  `createMixins` is the declaration: a `Context`, a mixin per part, and
  change callbacks as DOM events. Each entry declares its namespace first
  (`export const tabs = createMixins(tabsPrimitive)`) and makes its
  components from it with `createParts(tabs, tags)`. `docs/mixins.md`
  explains the design and its limits.
- `src/internal/`: shared code, not exported.
- `package.json` `exports` is generated from `src/`: run `bun run exports`
  after adding or removing an entry.
- `test/server/`: server rendering tests. A mixin that throws on the server
  is logged and skipped by Remix, not rejected: assert on `console.error`. `test/browser/`: Playwright tests
  against fixtures in `test/browser/fixtures/`. `test/preview/`: Playwright
  tests against the preview app.
- `preview/`: the docs and demo app (`bun run preview`).
  - `preview/app/demos/public/<component>/`: the demos.
  - `preview/app/docs/pages/<component>.ts`: each component's docs page,
    listing its demos.
- `scripts/preview-shot.ts`: screenshot a preview page and print its console
  errors.

## Writing docs and comments

Write about this package in Remix's terms. Don't compare it with UI SDK's
packages for other frameworks, and don't present the mixin interface as an
alternative ("the Remix way"): it is simply how this package works.
