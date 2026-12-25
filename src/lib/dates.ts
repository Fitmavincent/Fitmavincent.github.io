const timeZone = "Australia/Brisbane"

// en-US because the Australian and British locales write "June" and "Sept".
const short = new Intl.DateTimeFormat("en-US", {
  timeZone,
  day: "numeric",
  month: "short",
  year: "numeric",
})

/** "21 Dec 2026", in Brisbane. */
export function shortDate(date: Date) {
  const parts = Object.fromEntries(
    short.formatToParts(date).map(part => [part.type, part.value]),
  )
  return `${parts["day"]} ${parts["month"]} ${parts["year"]}`
}

const iso = new Intl.DateTimeFormat("en-CA", {
  timeZone,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
})

/** "2026-12-21" in Brisbane, for <time datetime>. */
export const isoDate = (date: Date) => iso.format(date)
