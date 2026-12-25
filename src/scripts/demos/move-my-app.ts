import { all, calm, one } from "../../lib/dom"

export function moveMyApp() {
  const rows = all("#disks li").map(row => ({
    row,
    load: one(".load", row) as HTMLButtonElement,
    name: one(".load", row).textContent.trim(),
  }))
  const say = one("#move-say")
  const button = one("#move-try")
  const ready = button.innerHTML
  let timers: ReturnType<typeof setTimeout>[] = []

  type Row = (typeof rows)[number]
  const isMoved = ({ row }: Row) => row.classList.contains("moved")

  const label = () => {
    const moved = rows.filter(isMoved).length
    one("#lane").style.setProperty("--n", String(moved))
    for (const item of rows)
      item.load.setAttribute(
        "aria-label",
        `${item.name}: move ${isMoved(item) ? "back to your Mac" : "to your drive"}`,
      )
    button.innerHTML = moved === rows.length ? "Put it back" : ready
  }
  const tell = (...lines: string[]) => {
    timers.forEach(clearTimeout)
    timers = []
    if (calm.matches) say.textContent = lines.at(-1) ?? ""
    else
      timers = lines.map((line, i) =>
        setTimeout(() => (say.textContent = line), i * 480),
      )
  }
  const flip = (item: Row) => {
    const moved = item.row.classList.toggle("moved")
    label()
    if (!moved) return tell(`${item.name}: back on your Mac, same path.`)
    tell(
      `${item.name}: copying…`,
      `${item.name}: verifying the copy…`,
      rows.every(isMoved)
        ? "All four moved and linked. Every old path still works."
        : `${item.name}: linked. Opens from the same path as before.`,
    )
  }

  for (const item of rows) {
    item.load.disabled = false
    item.load.addEventListener("click", () => flip(item))
    item.row.classList.remove("moved")
  }
  button.addEventListener("click", () => {
    window.tiger?.notice("move-my-app")
    const next = rows.find(item => !isMoved(item))
    if (next) return flip(next)
    rows.forEach(({ row }) => row.classList.remove("moved"))
    label()
    tell("All back on your Mac. Moves are reversible.")
  })
  say.textContent =
    "Move one across. A link stays behind, so its old path still works."
  label()
}
