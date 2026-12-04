import { PaginationMixins } from "../../demos/public/pagination/mixins.tsx"
import { PaginationDemo } from "../../demos/public/pagination/basic.tsx"
import { PaginationLinks } from "../../demos/public/pagination/links.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Buttons",
      description:
        "Given `total` and `pageSize`, `pagination.Context` counts the pages. A small reader takes the pages to show from `pagination.read(handle).slotState(\"list\").items`, with an ellipsis for each gap, so the list keeps one width as the page changes. Each page is a button made `pagination.link({ page })`.",
      component: PaginationDemo,
      file: "pagination/basic.tsx",
    },
    {
      title: "Links",
      description:
        "With `getHref`, `pagination.link({ page })`, `first()` and `last()` go on `<a>` elements and get their `href`, so every page is a link, which works without JavaScript and with a router.",
      component: PaginationLinks,
      file: "pagination/links.tsx",
    },
    {
      title: "First and last pages",
      description:
        "Twenty pages, uncontrolled with `defaultPage`, with `pagination.first()` and `pagination.last()` buttons beside previous and next. `pagination.onPageChange()` on the root reports each change and its reason.",
      component: PaginationMixins,
      file: "pagination/mixins.tsx",
    },
  ],
  composition: `<Pagination>
  <PaginationList>
    <PaginationItem>
      <PaginationPrevious />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink page={1} />
    </PaginationItem>
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext />
    </PaginationItem>
  </PaginationList>
</Pagination>`,
})
