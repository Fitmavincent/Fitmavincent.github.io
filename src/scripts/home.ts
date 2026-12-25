import { knottyMap } from "./demos/knotty-map"
import { moveMyApp } from "./demos/move-my-app"
import { worklogSolo } from "./demos/worklog-solo"
import { knottyMapThemes } from "./knotty-map-themes"

// Start only what is on the page, so taking an app off the shelf breaks nothing.
const parts: [selector: string, start: () => void][] = [
  ["#knot-try", knottyMap],
  ["#move-try", moveMyApp],
  ["#log-try", worklogSolo],
  [".themes", knottyMapThemes],
]
for (const [selector, start] of parts)
  if (document.querySelector(selector)) start()

// Let the demos move, once their starting state has been drawn.
requestAnimationFrame(() =>
  requestAnimationFrame(() => document.documentElement.classList.add("ready")),
)
