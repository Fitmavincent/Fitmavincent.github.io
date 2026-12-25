const channels = (hex: string) =>
  [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16))

const luminance = (hex: string) => {
  const [r = 0, g = 0, b = 0] = channels(hex).map(value => {
    const part = value / 255
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const contrast = (a: string, b: string) => {
  const [light = 0, dark = 0] = [luminance(a), luminance(b)].sort(
    (x, y) => y - x,
  )
  return (light + 0.05) / (dark + 0.05)
}

/** Whichever of white and the shop's ink is easier to read on a colour. */
export const inkOn = (ground: string) =>
  contrast(ground, "#ffffff") > contrast(ground, "#10261c")
    ? "#ffffff"
    : "#10261c"

/** The same colour in shadow, for the side of a button. */
export const shade = (hex: string) =>
  "#" +
  channels(hex)
    .map(value =>
      Math.round(value * 0.65)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
