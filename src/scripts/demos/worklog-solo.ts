import { all, one } from "../../lib/dom"

export function worklogSolo() {
  const events = all<HTMLButtonElement>("#day button")
  const sum = one("#log-sum")
  const button = one("#log-try")
  const ready = button.innerHTML

  const isConfirmed = (event: HTMLElement) =>
    event.getAttribute("aria-pressed") === "true"
  const confirm = (event: HTMLElement, yes: boolean) => {
    event.setAttribute("aria-pressed", String(yes))
    one("small", event).textContent = yes ? "1 h" : "0 min until confirmed"
  }
  const count = () => {
    const confirmed = events.filter(isConfirmed).length
    const full = confirmed === events.length
    sum.textContent = `${5 + confirmed} h`
    button.innerHTML = full ? "Start over" : ready
    return full
  }

  for (const event of events) {
    event.disabled = false
    event.addEventListener("click", () => {
      confirm(event, !isConfirmed(event))
      if (count()) window.tiger?.celebrate()
    })
  }
  button.addEventListener("click", () => {
    window.tiger?.press()
    const next = events.find(event => !isConfirmed(event))
    if (next) confirm(next, true)
    else {
      events.forEach(event => confirm(event, false))
      window.tiger?.reset()
    }
    if (count()) window.tiger?.celebrate()
  })

  // Say hello whenever the button, and so the tiger, comes into view.
  new IntersectionObserver(
    entries => {
      if ((entries.at(-1)?.intersectionRatio ?? 0) >= 0.9) window.tiger?.greet()
    },
    // Not 1: Chromium can call a button that is all in view 0.9999998 visible.
    { threshold: 0.9 },
  ).observe(button)
}
