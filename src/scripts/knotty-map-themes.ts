import { one } from "../lib/dom"

/** Mark the theme the page opened in, and follow the system until one is picked. */
export function knottyMapThemes() {
  const night = matchMedia("(prefers-color-scheme: dark)")
  let picked = false
  const follow = () => {
    if (picked) return
    const now = one(night.matches ? "#t-dark" : "#t-light") as HTMLInputElement
    now.checked = true
  }
  one(".themes").addEventListener("change", () => (picked = true))
  night.addEventListener("change", follow)
  follow()
}
