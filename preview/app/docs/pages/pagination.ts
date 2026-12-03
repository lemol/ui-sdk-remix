import { PaginationDemo } from "../../demos/public/pagination/basic.tsx"
import { PaginationLinks } from "../../demos/public/pagination/links.tsx"
import { defineDoc } from "../types.ts"

export default defineDoc({
  styles: "pagination/pagination.css",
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
