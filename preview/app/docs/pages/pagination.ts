import { PaginationMixins } from "../../demos/public/pagination/mixins.tsx"
import { PaginationDemo } from "../../demos/public/pagination/basic.tsx"
import { PaginationLinks } from "../../demos/public/pagination/links.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  examples: [
    {
      title: "Buttons",
      description:
        "Given total and pageSize, the pagination counts the pages. Its state's items list the pages to show, with an ellipsis for each gap, so the list keeps one width as the page changes.",
      component: PaginationDemo,
      file: "pagination/basic.tsx",
    },
    {
      title: "Links",
      description: "With getHref, every page is a link, which works without JavaScript and with a router.",
      component: PaginationLinks,
      file: "pagination/links.tsx",
    },
    {
      title: "The Remix way: mixins",
      description:
        "Buttons for twenty pages, each made a page with `pagination.link({ page })`, with `pagination.first()` to `pagination.last()` around them. A small reader takes the numbers and ellipses from `pagination.read()`, and `pagination.onPageChange()` reports each change and its reason.",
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
