/** Find an element the page can't do without. */
export function one(selector: string, root: ParentNode = document) {
  const found = root.querySelector<HTMLElement>(selector)
  if (!found) throw new Error(`Nothing on the page matches ${selector}`)
  return found
}

export const all = <E extends HTMLElement = HTMLElement>(selector: string) => [
  ...document.querySelectorAll<E>(selector),
]

export const calm = matchMedia("(prefers-reduced-motion: reduce)")
