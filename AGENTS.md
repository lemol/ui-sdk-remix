# AGENTS.md — ui-sdk-remix

A Remix 3 implementation of UI SDK, built on `@ui-sdk/core`, the same way
`@ui-sdk/react` and `@ui-sdk/vue` are. Core owns the behavior; this package
only renders it with Remix components and mixins.

Read `node_modules/remix/INDEX.md` to learn Remix 3 before changing anything.

Use Bun for everything: `bun install`, `bun test`, `bun run <script>`.
`bun run check` runs the exports check, typecheck and tests.

## Where things are

- `src/<component>.ts(x)`: one public entry per component, exported as
  `ui-sdk-remix/<component>`. Its core counterpart is
  `@ui-sdk/core/<component>`.
- `src/primitive.tsx`: `createParts`, the bridge from a core primitive to
  Remix parts. Most components start here.
- `src/internal/`: shared code, not exported.
- `package.json` `exports` is generated from `src/`: run `bun run exports`
  after adding or removing an entry.
- `test/server/`: server rendering tests. `test/browser/`: Playwright tests
  against fixtures in `test/browser/fixtures/`. `test/preview/`: Playwright
  tests against the preview app.
- `preview/`: the docs and demo app (`bun run preview`).
  - `preview/app/demos/public/<component>/`: the demos.
  - `preview/app/docs/pages/<component>.ts`: each component's docs page,
    listing its demos.
- `scripts/preview-shot.ts`: screenshot a preview page and print its console
  errors.
