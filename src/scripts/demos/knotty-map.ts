import { all, calm, one } from "../../lib/dom"

export function knottyMap() {
  const map = one("#map")
  const say = one("#knot-say")
  const chips = all(".steps button")
  const text = [
    "You’re about to change math in Excalidraw. What could it reach?",
    "Step 1. It reaches excalidraw, element, common, sloppy/src and excalidraw-app.",
    "Step 2. It reaches history and utils.",
    "Step 3. It reaches dev-docs and examples. That’s 2,130 functions in 403 files.",
  ]
  let step = 0
  let timer: ReturnType<typeof setTimeout> | undefined

  const show = (n: number) => {
    step = n
    map.dataset["step"] = String(n)
    say.textContent = text[n] ?? ""
    chips.forEach((chip, i) =>
      chip.setAttribute("aria-pressed", String(i + 1 === n)),
    )
  }

  one("#knot-try").addEventListener("click", () => {
    window.tiger?.notice("knotty-map")
    clearTimeout(timer)
    if (calm.matches) return show((step % 3) + 1)
    show(0)
    const next = () => {
      show(step + 1)
      if (step < 3) timer = setTimeout(next, 1500)
    }
    timer = setTimeout(next, 250)
  })
  chips.forEach((chip, i) =>
    chip.addEventListener("click", () => {
      clearTimeout(timer)
      show(i + 1)
    }),
  )
  show(0)
}
