# Preview app

A documentation site for `ui-sdk-remix`: one page per component with a
live demo, its code, installation, usage, examples, keyboard support and an
API reference. It is a Remix 3 app, run by Bun.

```sh
bun run preview          # http://localhost:44100/components
bun test test/preview    # every page renders, hydrates, and its demos work
bun scripts/preview-shot.ts /components/select shot.png [--dark] [--full] [--click="text=Open"]
bun scripts/preview-diff.ts select out/ [--dark] [--click="button"] [--clip="dialog[open]"]   # a page against its native one
bun run build:preview    # the static site, in dist/preview
PREVIEW_URL=https://ui-sdk-remix.vercel.app bun test test/preview   # test a deployed preview
```

## How it's built

```txt
preview/
├── server.ts                    # Bun.serve → router.fetch
└── app/
    ├── routes.ts                # /, /components, /components/:name, /native, /native/:name, /assets/*
    ├── router.ts                # render({ assets }) middleware, controllers
    ├── assets.ts                # Remix's asset server: app public/ folders, src/, npm
    ├── actions/
    │   ├── controller.tsx       # assets, and / → /components
    │   ├── document.tsx         # the document shell
    │   ├── public/entry.ts      # run(): hydrates client entries
    │   └── components/          # the index and component pages
    ├── docs/
    │   ├── catalog.ts           # every component: slug, title, summary
    │   ├── native.ts            # which components have a native entry, and its exports
    │   ├── api.ts               # the API reference, read from core's schemas and types
    │   └── pages/<slug>.ts      # a component's examples, composition, keyboard, notes, and its native page
    ├── demos/public/<slug>/     # the demos: client entries, styled by core's web.css
    │   └── native.tsx, native.css   # the native entry's demo, and the look of core's web.css for it
    └── ui/                      # layout, highlighter; public/: search, theme, Native switch, code tabs
```

- Components get their look from `@ui-sdk/core/web.css`, loaded on every page
  before `ui/public/site.css`, which styles only the site itself and squares
  its corners to match.
- Pages render on the server. Each demo is a `clientEntry`, hydrated by
  `run()`; nothing else on the page needs JavaScript, apart from the
  search, the theme switch and the code tabs, which are client entries too.
- The browser loads the library from `src/` through Remix's asset server, by
  the same `ui-sdk-remix/<entry>` imports the demos show.
- The API reference isn't written by hand: `docs/api.ts` reads each core
  primitive's options and parts from its schema, their descriptions and
  types from `@ui-sdk/core`'s `.d.ts` files, and the parts' summaries from
  this package's documentation comments.

## Native pages

A component with a native entry, `ui-sdk-remix/<slug>/native`, has a second
page at `/native/<slug>`: the same example, written with the native entry
only. The Native switch in the header moves between the two, and every link
stays on the side you're on. A component with no native entry shows its one
page on both sides, and says so; the sidebar dims it.

The two pages have to look the same. Core's stylesheet reaches a native part
by its `data-slot`, and `demos/public/<slug>/native.css` draws what the
browser draws itself: a checkbox's mark, a slider's track, a closed
`<dialog>`. It's loaded on the native page only, shown as a tab beside the
example's code, and shipped in `docs/components/<slug>.md`.

`test/preview/native.browser.test.ts` holds them to it: each native demo
imports native entries only, and its first example draws the same pixels as
the component's. The few that can't are listed in the test with the reason.
`scripts/preview-diff.ts` writes both screenshots and their difference while
you work on one, in dark mode or with a popup open too.

## Static build

The preview is deployed as static files, to https://ui-sdk-remix.vercel.app:
Vercel runs `bun run build:preview` on every push to `main`, as `vercel.json`
says. `scripts/build-preview.ts` renders every page with the app's own
router, then writes every asset the pages load, and every asset those
load, from the asset server, which minifies and fingerprints them in
production. `vercel.json` serves the pages without `.html`, redirects `/`
to `/components`, and serves `.ts` and `.tsx` modules as JavaScript.

Nothing on a page needs the server once it's loaded. Keep it that way: a
page that fetched from the app at runtime would fail once deployed.

## Adding a component's page

1. Write each example as its own file in `app/demos/public/<slug>/`, exporting
   one client entry whose function has the export's name and takes no props:

   ```tsx
   export const SelectDemo = clientEntry(import.meta.url, function SelectDemo(handle: Handle) {
     return () => (
       <select.Context>
         <div mix={select.root()}>…</div>
       </select.Context>
     )
   })
   ```

   Write it with mixins: the entry's namespace (`select`) on your own
   elements, its changes heard with `select.onValueChange()`, and state
   read in a small reader component with `select.read(handle)`. Import from
   `ui-sdk-remix/<entry>`, as an app would. The code tab shows the file as
   it is.
2. Don't style it. Every page loads `@ui-sdk/core/web.css`, core's default
   look, which styles the parts by their `data-slot` and state, as on
   ui-sdk.dev, and draws their chevrons, checks and other icons when a part
   has no icon of its own. Only if a demo needs layout web.css doesn't give
   (a fixed height for a scroll area, say), add a small inline `style`, or
   `app/demos/public/<slug>/<slug>.css` named by the page's `styles`. State
   is styled with `css()` from the part's attributes, like `[data-state]`.
3. Describe the page in `app/docs/pages/<slug>.ts` with `defineDoc()`: its
   examples (the first shows under the title), the parts' composition, keys,
   and notes on what is particular to this package.
4. If the component has a native entry, write `app/demos/public/<slug>/native.tsx`
   with it, and `native.css` for what core's stylesheet doesn't draw on the
   browser's element, and name both in the page's `native` block. Compare
   with `bun scripts/preview-diff.ts <slug>` until it says `identical`.
5. Run `bun run docs`. The package ships each page as Markdown too, in
   `docs/components/<slug>.md`, with `docs/llms.txt` as their index, for
   agents. Both are generated from the catalog, the page and its demos, and
   `bun run check` fails while they're out of date.
