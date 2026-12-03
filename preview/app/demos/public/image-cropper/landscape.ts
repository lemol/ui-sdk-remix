/** A landscape drawn as an SVG, so the demos load without a network. */
export const landscape = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a8a"/><stop offset=".55" stop-color="#f472b6"/><stop offset="1" stop-color="#fdba74"/></linearGradient>
    <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset="1" stop-color="#312e81"/></linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#sky)"/>
  <circle cx="820" cy="420" r="90" fill="#fde68a"/>
  <path d="M0 520 230 300 380 430 560 220 760 470 900 360 1200 560V800H0z" fill="#4c1d95"/>
  <path d="M0 600 180 470 360 580 560 430 760 590 980 480 1200 620V800H0z" fill="#1e1b4b"/>
  <rect y="640" width="1200" height="160" fill="url(#lake)" opacity=".85"/>
  <path d="M600 660h260M640 700h180M680 740h100" stroke="#fde68a" stroke-width="6" stroke-linecap="round" opacity=".7"/>
</svg>`)}`
