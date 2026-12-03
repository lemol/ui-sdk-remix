# Preview app

A documentation site for `ui-sdk-remix`, like [ui-sdk.dev's component
pages](https://ui-sdk.dev/docs/react/components/): one page per component
with a live demo, its code, installation, usage, examples, keyboard
support and an API reference. It is a Remix 3 app, run by Bun.

```sh
bun run preview          # http://localhost:44100/components
bun test test/preview    # every page renders, hydrates, and its demos work
bun scripts/preview-shot.ts /components/select shot.png [--dark] [--full] [--click="text=Open"]
```

## How it's built

```txt
preview/
├── server.ts                    # Bun.serve → router.fetch
└── app/
    ├── routes.ts                # /, /components, /components/:name, /assets/*
    ├── router.ts                # render({ assets }) middleware, controllers
    ├── assets.ts                # Remix's asset server: app public/ folders, src/, npm
    ├── actions/
    │   ├── controller.tsx       # assets, and / → /components
    │   ├── document.tsx         # the document shell
    │   ├── public/entry.ts      # run(): hydrates client entries
    │   └── components/          # the index and component pages
    ├── docs/
    │   ├── catalog.ts           # every component: slug, title, summary
    │   ├── api.ts               # the API reference, read from core's schemas and types
    │   └── pages/<slug>.ts      # a component's examples, composition, keyboard, notes
    ├── demos/public/<slug>/     # the demos, client entries, and their stylesheet
    └── ui/                      # layout, highlighter; public/: search, theme, code tabs
```

- Pages render on the server. Each demo is a `clientEntry`, hydrated by
  `run()`; nothing else on the page needs JavaScript, apart from the
  search, the theme switch and the code tabs, which are client entries too.
- The browser loads the library from `src/` through Remix's asset server, by
  the same `ui-sdk-remix/<entry>` imports the demos show.
- The API reference isn't written by hand: `docs/api.ts` reads each core
  primitive's options and parts from its schema, their descriptions and
  types from `@ui-sdk/core`'s `.d.ts` files, and the parts' summaries from
  this package's documentation comments.

## Adding a component's page

1. Write each example as its own file in `app/demos/public/<slug>/`, exporting
   one client entry whose function has the export's name and takes no props:

   ```tsx
   export const SelectDemo = clientEntry(import.meta.url, function SelectDemo(handle: Handle) {
     return () => <Select>…</Select>
   })
   ```

   Import from `ui-sdk-remix/<entry>`, as an app would. The code tab shows
   the file as it is.
2. Style it in `app/demos/public/<slug>/<slug>.css`, with class names and the
   parts' `data-*` and ARIA state, using the site's tokens (`--border`,
   `--surface-raised`, `--muted`, `--accent`, `--radius`, `--shadow`…).
3. Describe the page in `app/docs/pages/<slug>.ts` with `defineDoc()`: its
   stylesheet, its examples (the first shows under the title), the parts'
   composition, keys, and notes on what differs from `@ui-sdk/react`.
