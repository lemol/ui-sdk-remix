import { renderToString } from "remix/component/server"
import { Calendar } from "../src/calendar.tsx"
import { DateInput, DateInputSegment } from "../src/date-input.tsx"
import { TimeInput } from "../src/time-input.tsx"
import { DatePicker } from "../src/date-picker.tsx"
const html = await renderToString(<Calendar aria-label="x" defaultMonth="2024-03" today="2024-03-10" defaultValue="2024-03-14" locale="en-US" />)
console.log(html.slice(0, 2500))
console.log("----")
console.log(await renderToString(<DateInput locale="en-US" aria-label="d" defaultValue="2024-03-14" />))
console.log("----")
console.log(await renderToString(<TimeInput locale="en-US" aria-label="t" defaultValue="07:30" />))
console.log("----")
console.log((await renderToString(<DatePicker locale="en-US" aria-label="p" />)).slice(0, 2000))
