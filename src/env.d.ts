/**
 * All the page knows about the tiger. src/components/Tiger.astro puts one on
 * `window.tiger`; the demos call it and carry on if it isn't there. Give no
 * element the id "tiger": browsers would put that on `window.tiger` instead.
 */
interface Tiger {
  /** Worklog's "Try me" button was pressed. */
  press(): void
  /** The last suggestion was confirmed: 8 h of 8 h. */
  celebrate(): void
  /** "Start over" was pressed. */
  reset(): void
  /** Another app's "Try me" button was pressed. */
  notice(which: "knotty-map" | "move-my-app"): void
  /** The tiger has come into view. */
  greet(): void
}

interface Window {
  tiger?: Tiger
}
