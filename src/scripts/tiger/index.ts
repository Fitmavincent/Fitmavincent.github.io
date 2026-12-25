import { calm } from "../../lib/dom"
import {
  breathe,
  celebrate,
  enjoy,
  look,
  pat,
  press,
  resting,
  startle,
  units,
  type Ease,
  type Move,
  type Part,
  type Pose,
} from "./moves"

const parts = Object.keys(units) as Part[]
const eases: Record<Ease, (t: number) => number> = {
  in: t => t * t,
  out: t => 1 - (1 - t) ** 3,
  inOut: t => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2),
  back: t => 1 + 2.5 * (t - 1) ** 3 + 1.5 * (t - 1) ** 2,
}

/** How long the paw takes to come down on the button and lift again. */
const pawLands = 260
/** It moves by itself at most this often. */
const quietFor = 12_000
const shirtKey = "tiger-shirt"

/** Where a part is, some milliseconds into a move that found it at `from`. */
function partAt(move: Move, part: Part, now: number, from: number, rest: Pose) {
  const keys = move.parts[part] ?? [[180, rest[part], "out"] as const]
  let at = 0
  let value = from
  for (const [nextAt, nextValue, ease = "inOut"] of keys) {
    if (now <= nextAt)
      return (
        value + (nextValue - value) * eases[ease]((now - at) / (nextAt - at))
      )
    at = nextAt
    value = nextValue
  }
  return value
}

/** The last face a move has asked for so far. */
const faceAt = <F>(faces: [at: number, face: F][] = [], now: number) =>
  faces.findLast(([at]) => now >= at)?.[1]

export function wakeTiger(tiger: HTMLElement): Tiger {
  const phone = matchMedia("(max-width: 719px)")
  const button = tiger.closest(".box")?.querySelector(".try")

  let move: Move | undefined
  let began = 0
  let frame = 0
  let from = resting(phone.matches)
  let pose = from
  let inView = false
  let swapped = false
  let pressed = -Infinity
  let greeted = -Infinity
  let timers: ReturnType<typeof setTimeout>[] = []

  const later = (wait: number, then: () => void) =>
    timers.push(setTimeout(then, wait))

  function face(eyes = "open", mouth = "rest") {
    tiger.dataset["eyes"] = eyes
    tiger.dataset["mouth"] = mouth
  }
  function swapShirt() {
    const next = tiger.dataset["shirt"] === "braces" ? "tag" : "braces"
    tiger.dataset["shirt"] = next
    try {
      localStorage.setItem(shirtKey, next)
    } catch {}
  }
  /** Forget what was still to come. */
  function forget() {
    timers.forEach(clearTimeout)
    timers = []
    button?.classList.remove("down")
  }
  /** Stop, and sit as the stylesheet says. */
  function settle() {
    forget()
    cancelAnimationFrame(frame)
    move = undefined
    pose = resting(phone.matches)
    for (const part of parts) tiger.style.removeProperty(`--${part}`)
    face()
  }
  function step() {
    if (!move) return
    const now = performance.now() - began
    if (move.swap !== undefined && !swapped && now >= move.swap) {
      swapped = true
      swapShirt()
    }
    if (now >= move.lasts || !inView || calm.matches) return settle()
    const rest = resting(phone.matches)
    const next = { ...pose }
    for (const part of parts) {
      next[part] = partAt(move, part, now, from[part], rest)
      tiger.style.setProperty(`--${part}`, next[part].toFixed(3) + units[part])
    }
    pose = next
    face(faceAt(move.eyes, now), faceAt(move.mouth, now))
    frame = requestAnimationFrame(step)
  }
  /** Start a move from wherever the last one has got to. */
  function play(next: Move) {
    if (!inView) return
    const idle = !move
    from = idle ? resting(phone.matches) : pose
    move = next
    swapped = false
    began = performance.now()
    if (idle) frame = requestAnimationFrame(step)
  }
  /** With reduced motion only the face changes, for a moment. */
  function hold(eyes: string, mouth: string, lasts: number) {
    settle()
    face(eyes, mouth)
    later(lasts, settle)
  }
  function greet() {
    if (move || !inView || calm.matches) return
    if (performance.now() - greeted < quietFor) return
    greeted = performance.now()
    play(breathe(phone.matches))
  }

  new IntersectionObserver(
    entries => {
      inView = entries.at(-1)?.isIntersecting ?? false
      if (inView) greet()
    },
    { threshold: 0.1 },
  ).observe(tiger)
  for (const sign of ["pointermove", "scroll", "keydown"])
    addEventListener(sign, greet, { passive: true })
  tiger.querySelector(".skull")?.addEventListener("click", () => {
    if (calm.matches) {
      swapShirt()
      hold("happy", "happy", 2200)
    } else {
      play(enjoy(phone.matches))
    }
  })

  return {
    press() {
      const quick = performance.now() - pressed < 420
      pressed = performance.now()
      if (calm.matches) return settle()
      forget()
      // the button goes down under the paw
      later(quick ? 112 : 165, () => button?.classList.add("down"))
      later(quick ? 225 : 295, () => button?.classList.remove("down"))
      play((phone.matches ? pat : press)(quick))
    },
    celebrate() {
      if (calm.matches) return hold("happy", "happy", 2200)
      // let the press that got here finish first
      const wait = pressed + pawLands - performance.now()
      later(Math.max(0, wait), () => play(celebrate(phone.matches)))
    },
    reset() {
      if (calm.matches) return settle()
      forget()
      play(startle(phone.matches))
    },
    notice(which) {
      if (calm.matches) hold("open", "o", 1200)
      else play(look(which, phone.matches))
    },
  }
}
