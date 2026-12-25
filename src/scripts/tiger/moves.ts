// How the tiger moves. A move gives some of the tiger's parts a list of
// keyframes: [milliseconds from the start, value, easing into it]. Parts it
// leaves out go back to rest, and every move ends at rest, so any move can
// interrupt any other.

/** Each part is a custom property in src/components/Tiger.astro. These are their units. */
// prettier-ignore
export const units = {
  bodyX: "px", bodyY: "px", body: "deg", bodyWide: "", bodyTall: "",
  spine: "deg", tail: "deg", nearLeg: "deg", farLeg: "deg",
  headX: "px", headY: "px", head: "deg", nearEar: "deg", farEar: "deg",
  farArm: "deg", farArmX: "px", farArmY: "px",
  nearArm: "deg", nearArmX: "px", nearArmY: "px",
  paw: "deg", pawWide: "", pawTall: "",
  pupilX: "px", pupilY: "px", brow: "deg", browY: "px", blush: "",
  // the marks around it: stars, "!", and lines where the paw lands
  sparkle: "", sparkleSize: "", surprise: "", surpriseY: "px", tap: "", pat: "",
  shadow: "", shadowSize: "",
}

export type Part = keyof typeof units
export type Pose = Record<Part, number>
export type Eyes = "open" | "blink" | "squint" | "happy"
export type Mouth = "rest" | "press" | "happy" | "o"
export type Ease = "in" | "out" | "inOut" | "back"
type Keyframe = [at: number, value: number, ease?: Ease]

export interface Move {
  lasts: number
  parts: Partial<Record<Part, Keyframe[]>>
  eyes?: [at: number, eyes: Eyes][]
  mouth?: [at: number, mouth: Mouth][]
}

/** The pose between moves. The styles in Tiger.astro start from the same numbers. */
// prettier-ignore
const beside: Pose = {
  bodyX: 0, bodyY: 0, body: 0, bodyWide: 1, bodyTall: 1,
  spine: 0, tail: 0, nearLeg: 0, farLeg: 0,
  headX: 0, headY: 0, head: 0, nearEar: 0, farEar: 0,
  farArm: 0, farArmX: 0, farArmY: 0,
  nearArm: 0, nearArmX: 0, nearArmY: 0,
  paw: 0, pawWide: 1, pawTall: 1,
  pupilX: 0, pupilY: 0, brow: 0, browY: 0, blush: 0.16,
  sparkle: 0, sparkleSize: 0.5, surprise: 0, surpriseY: 8, tap: 0, pat: 0,
  shadow: 0.24, shadowSize: 1,
}
/** On phones it sits on the box, with its paw down on the lid. */
const onTop: Pose = {
  ...beside,
  nearArm: 24,
  nearArmX: -4,
  nearArmY: 4,
  paw: -16,
}

export const resting = (phone: boolean) => (phone ? onTop : beside)

/** Lean from the hips and press the button beside it. The paw stops at the rim, clear of the words. */
// prettier-ignore
export function press(quick: boolean): Move {
  if (quick) {
    return { lasts: 380, parts: {
      bodyWide: [[48, 0.975], [120, 1.028], [250, 0.99], [380, 1]],
      bodyTall: [[48, 1.03], [120, 0.96], [250, 1.015], [380, 1]],
      spine: [[48, -4.4, "out"], [120, 4.6, "in"], [185, 3.8], [300, -1.2, "out"], [380, 0]],
      head: [[62, -3.8], [150, 4.2, "out"], [270, -1.6], [380, 0]],
      nearEar: [[74, -9], [170, 8.5], [295, -3.5], [380, 0]],
      farEar: [[74, -5.5], [170, 5.5], [380, 0]],
      tail: [[62, 11, "out"], [155, 2.5, "out"], [280, 7], [380, 0]],
      farArm: [[62, 3.5], [150, -7], [380, 0]],
      nearLeg: [[150, -2.5], [380, 0]],
      farLeg: [[162, -3.2], [380, 0]],
      nearArm: [[48, -10, "out"], [118, -4.6, "in"], [185, -3.8], [300, -1.4, "out"], [380, 0]],
      nearArmX: [[48, -12], [118, -9, "in"], [185, -8.5], [380, 0, "out"]],
      nearArmY: [[48, -9], [118, -3, "in"], [185, -2], [380, 0, "out"]],
      paw: [[54, 11], [122, -6, "out"], [192, -4.8], [305, 2.5], [380, 0]],
      pawWide: [[48, 0.98], [122, 0.89], [205, 0.94], [380, 1]],
      pawTall: [[48, 1.03], [122, 1.12], [205, 1.05], [380, 1]],
      browY: [[48, -2], [120, 4.5], [380, 0]],
      brow: [[120, 9], [380, 0]],
      blush: [[120, 0.42], [380, 0.16]],
      tap: [[108, 0], [124, 0.95], [188, 0.85], [245, 0]]
    },
    eyes: [[112, "squint"], [222, "open"]],
    mouth: [[0, "press"], [265, "rest"]],
    }
  }
  return { lasts: 580, parts: {
    bodyWide: [[92, 0.968], [175, 1.032, "out"], [285, 1.015], [435, 0.99], [580, 1]],
    bodyTall: [[92, 1.038], [175, 0.952, "out"], [285, 0.98], [435, 1.015], [580, 1]],
    spine: [[92, -5.8, "out"], [175, 5.2, "in"], [265, 4.4], [425, -1.4, "out"], [580, 0]],
    headX: [[108, -3], [198, 2.5], [580, 0]],
    head: [[110, -5.0, "out"], [212, 4.8, "out"], [315, 2.8], [455, -1.8, "out"], [580, 0]],
    nearEar: [[128, -12, "out"], [238, 11, "out"], [380, -5.5], [495, 2.5], [580, 0]],
    farEar: [[128, -7], [238, 7], [410, -2.5], [580, 0]],
    tail: [[112, 13, "out"], [228, 2, "out"], [390, 9], [505, 2], [580, 0]],
    farArm: [[112, 4.5, "out"], [205, -9, "out"], [360, -3], [465, 2], [580, 0]],
    nearLeg: [[110, 0], [218, -3.2, "out"], [380, 0], [580, 0]],
    farLeg: [[120, 0], [232, -4.4, "out"], [395, 0], [580, 0]],
    nearArm: [[92, -13, "out"], [172, -5.2, "in"], [262, -4.4], [420, -2.0, "out"], [580, 0]],
    nearArmX: [[92, -15, "out"], [172, -10.5, "in"], [262, -9.5], [430, -3], [580, 0]],
    nearArmY: [[92, -12, "out"], [172, -4, "in"], [262, -3], [430, -2], [580, 0]],
    paw: [[102, 14, "out"], [178, -6.5, "out"], [270, -5.0], [435, 3.0, "out"], [580, 0]],
    pawWide: [[92, 0.97], [178, 0.88, "out"], [275, 0.92], [430, 1.01], [580, 1]],
    pawTall: [[92, 1.03], [178, 1.13, "out"], [275, 1.07], [430, 0.99], [580, 1]],
    pupilX: [[92, 2.5], [175, 3.5], [430, 0]],
    pupilY: [[92, 1.5], [175, 3.0], [430, 0]],
    browY: [[92, -3], [175, 4.5], [390, 0]],
    brow: [[92, -6], [175, 11], [390, 0]],
    blush: [[165, 0.44], [430, 0.16]],
    tap: [[155, 0], [176, 1], [250, 0.9], [315, 0]],
    shadowSize: [[92, 0.97], [175, 1.04], [580, 1]]
  },
  eyes: [[162, "squint"], [298, "open"]],
  mouth: [[75, "press"], [365, "rest"]],
  }
}

/** Phones: the button is below, out of reach, so pat the top of the box in time with it. */
// prettier-ignore
export function pat(quick: boolean): Move {
  if (quick) {
    return { lasts: 380, parts: {
      bodyWide: [[48, 0.975], [120, 1.048], [250, 0.99], [380, 1]],
      bodyTall: [[48, 1.03], [120, 0.948], [250, 1.015], [380, 1]],
      spine: [[48, -3.0, "out"], [120, 4.4, "in"], [190, 3.6], [380, 0, "out"]],
      head: [[58, 6.5, "out"], [145, 11.5, "out"], [245, 8.5], [380, 0, "out"]],
      nearEar: [[72, -8], [168, 9], [380, 0]],
      farEar: [[72, -5], [168, 6], [380, 0]],
      tail: [[60, 11, "out"], [155, 2], [280, 6], [380, 0]],
      farArm: [[148, -7], [380, 0]],
      nearArm: [[48, 7, "out"], [118, 28, "in"], [190, 27], [380, 24, "out"]],
      nearArmX: [[48, -2], [118, -6], [380, -4]],
      nearArmY: [[48, -4], [118, 7], [380, 4]],
      paw: [[52, 4], [122, -20, "out"], [195, -18], [380, -16]],
      pawWide: [[48, 0.97], [122, 1.11], [210, 1.05], [380, 1]],
      pawTall: [[48, 1.03], [122, 0.87], [210, 0.94], [380, 1]],
      pupilX: [[48, 2], [240, 2.5], [380, 0]],
      pupilY: [[48, 5.5], [240, 6], [380, 0]],
      browY: [[120, 4], [380, 0]],
      blush: [[120, 0.42], [380, 0.16]],
      pat: [[108, 0], [124, 0.95], [195, 0.85], [255, 0]]
    },
    eyes: [[112, "squint"], [225, "open"]],
    mouth: [[0, "press"], [265, "rest"]],
    }
  }
  return { lasts: 580, parts: {
    bodyWide: [[98, 0.97], [178, 1.052, "out"], [288, 1.02], [440, 0.99], [580, 1]],
    bodyTall: [[98, 1.035], [178, 0.942, "out"], [288, 0.975], [440, 1.015], [580, 1]],
    spine: [[98, -3.6, "out"], [178, 5.0, "in"], [270, 4.2], [430, -1.2, "out"], [580, 0]],
    headY: [[95, 2], [195, 5], [340, 3], [580, 0]],
    head: [[95, 8.0, "out"], [205, 12.8, "out"], [335, 9.5], [470, -1.5, "out"], [580, 0]],
    nearEar: [[122, -11, "out"], [235, 11, "out"], [385, -5], [495, 2.5], [580, 0]],
    farEar: [[122, -6.5], [235, 7], [410, -2], [580, 0]],
    tail: [[110, 12, "out"], [228, 2, "out"], [395, 8], [505, 2], [580, 0]],
    farArm: [[110, 3.5], [208, -9, "out"], [440, 1.5], [580, 0]],
    nearLeg: [[215, -2.5], [580, 0]],
    farLeg: [[228, -3.5], [580, 0]],
    nearArm: [[98, 3, "out"], [175, 29, "in"], [268, 28], [425, 21, "out"], [580, 24]],
    nearArmX: [[98, -2], [175, -6.5, "in"], [268, -6], [580, -4]],
    nearArmY: [[98, -6, "out"], [175, 7.5, "in"], [268, 7], [580, 4]],
    paw: [[106, 8, "out"], [180, -21, "out"], [274, -19], [430, -13], [580, -16]],
    pawWide: [[98, 0.96], [180, 1.13, "out"], [275, 1.07], [430, 0.99], [580, 1]],
    pawTall: [[98, 1.04], [180, 0.85, "out"], [275, 0.92], [430, 1.01], [580, 1]],
    pupilX: [[90, 2.2], [340, 2.5], [580, 0]],
    pupilY: [[90, 5.8], [340, 6.2], [580, 0]],
    browY: [[98, -2.5], [178, 4.5], [390, 0]],
    brow: [[98, -5], [178, 10], [390, 0]],
    blush: [[165, 0.44], [430, 0.16]],
    pat: [[158, 0], [178, 1], [255, 0.9], [325, 0]],
    shadowSize: [[98, 0.97], [178, 1.05], [580, 1]]
  },
  eyes: [[162, "squint"], [298, "open"]],
  mouth: [[80, "press"], [365, "rest"]],
  }
}

/** Two hops with both paws up. */
// prettier-ignore
export function celebrate(phone: boolean): Move {
  const rest = resting(phone)
  return { lasts: 1920, parts: {
    bodyX: [[175, -3], [375, 3], [565, -2], [775, 4], [1080, 0], [1920, 0]],
    bodyY: [[175, 8, "inOut"], [375, -38, "out"], [565, 7, "in"], [775, -30, "out"], [980, 6, "in"], [1170, -9, "out"], [1360, 2], [1920, 0]],
    body: [[175, -1.8], [375, 2.2], [565, -2.4], [775, 2.5], [1000, -1.5], [1320, 0.8], [1920, 0]],
    bodyWide: [[175, 1.10], [375, 0.92], [565, 1.09], [775, 0.93], [980, 1.06], [1200, 0.98], [1920, 1]],
    bodyTall: [[175, 0.88], [375, 1.10], [565, 0.90], [775, 1.085], [980, 0.93], [1200, 1.025], [1920, 1]],
    spine: [[175, 4.8, "inOut"], [375, -6.2, "out"], [565, 3.5], [775, -6.8, "out"], [990, 2.5], [1280, -3.2], [1620, 1.2], [1920, 0]],
    head: [[195, 6.0], [405, -10.5, "out"], [595, -3.5], [810, -11.5, "out"], [1050, -5.5], [1380, -4.0], [1680, 1.5], [1920, 0]],
    nearEar: [[205, -15], [415, 16], [595, -14], [820, 17], [1020, -12], [1240, 12], [1480, -6], [1720, 3], [1920, 0]],
    farEar: [[215, -10], [430, 13], [615, -10], [835, 14], [1080, -7], [1500, 2], [1920, 0]],
    tail: [[165, 4], [305, 22], [435, -3], [580, 20], [740, -2], [890, 21], [1060, 4], [1260, 16], [1520, 4], [1920, 0]],
    nearLeg: [[175, 0], [405, 15, "out"], [565, -2, "in"], [805, 13, "out"], [980, -1.5, "in"], [1190, 5], [1370, 0], [1920, 0]],
    farLeg: [[175, 0], [425, 19, "out"], [575, -2.5, "in"], [825, 17, "out"], [990, -2, "in"], [1210, 6.5], [1390, 0], [1920, 0]],
    farArm: [[175, 10], [385, -126, "out"], [570, -96], [785, -132, "out"], [1010, -102], [1290, -118], [1560, -56], [1760, 4], [1920, 0]],
    farArmX: [[175, 0], [385, 36], [785, 38], [1290, 30], [1720, 0], [1920, 0]],
    farArmY: [[175, 2], [385, -24], [785, -26], [1290, -18], [1720, 0], [1920, 0]],
    nearArm: [[175, rest.nearArm + 10], [375, -28, "out"], [565, -14], [775, -34, "out"], [1000, -16], [1280, -24], [1560, -6], [1770, rest.nearArm + 3], [1920, rest.nearArm]],
    nearArmX: [[175, rest.nearArmX], [375, -4], [775, -4], [1280, -2], [1920, rest.nearArmX]],
    nearArmY: [[175, rest.nearArmY + 4], [375, 2], [775, 0], [1280, 2], [1920, rest.nearArmY]],
    paw: [[190, -8], [405, -14], [595, 8], [810, -16], [1060, 8], [1310, -12], [1650, rest.paw - 2], [1920, rest.paw]],
    browY: [[195, -7], [1560, -6], [1920, 0]],
    brow: [[195, -12], [1560, -10], [1920, 0]],
    blush: [[185, 0.76], [1580, 0.70], [1920, 0.16]],
    sparkle: [[210, 0], [340, 1], [640, 0.75], [840, 1], [1420, 0.85], [1700, 0]],
    sparkleSize: [[210, 0.35], [375, 1.15, "back"], [640, 0.92], [840, 1.12, "back"], [1460, 0.95], [1700, 0.4]],
    shadowSize: [[175, 1.10], [375, 0.74], [565, 1.08], [775, 0.78], [980, 1.05], [1920, 1]],
    shadow: [[175, 0.30], [375, 0.11], [565, 0.28], [775, 0.13], [980, 0.26], [1920, 0.24]]
  },
  eyes: [[180, "happy"], [1650, "open"]],
  mouth: [[180, "happy"], [1650, "rest"]],
  }
}

/** Sit back, gasp, shake the head, then pat the button again. */
// prettier-ignore
export function startle(phone: boolean): Move {
  const rest = resting(phone)
  return { lasts: 960, parts: {
    bodyY: [[110, -6, "out"], [260, 2], [960, 0]],
    bodyWide: [[135, 0.96], [365, 1.035], [690, 1.02], [960, 1]],
    bodyTall: [[135, 1.045], [365, 0.965], [690, 0.98], [960, 1]],
    spine: [[135, -6.2, "out"], [380, -2.2], [690, 2.6], [960, 0]],
    head: [[150, -7.5, "out"], [330, 4.8], [500, -3.5], [700, 2.8], [960, 0]],
    nearEar: [[165, -18, "out"], [375, -11], [575, 9.5, "out"], [775, -3.5], [960, 0]],
    farEar: [[165, -11], [575, 6], [960, 0]],
    tail: [[185, 16, "out"], [490, 3], [750, 10], [960, 0]],
    farArm: [[165, -18, "out"], [440, -6], [720, 2], [960, 0]],
    nearLeg: [[165, -4], [420, 0], [960, 0]],
    farLeg: [[180, -5], [440, 0], [960, 0]],
    nearArm: [[145, phone ? 6 : -13, "out"], [545, phone ? 14 : -6], [690, phone ? 27 : 3.5, "in"], [790, phone ? 26 : 1.5], [960, rest.nearArm]],
    nearArmX: [[145, rest.nearArmX - 6], [690, rest.nearArmX], [960, rest.nearArmX]],
    nearArmY: [[145, rest.nearArmY - 6], [690, rest.nearArmY + 2], [960, rest.nearArmY]],
    paw: [[165, rest.paw + 12], [695, rest.paw - 6], [960, rest.paw]],
    browY: [[125, -6.5], [470, -2], [960, 0]],
    brow: [[125, -10], [960, 0]]
  },
  eyes: [[95, "blink"], [215, "open"]],
  mouth: [[0, "o"], [530, "rest"]],
  }
}

/** Look at the box that was pressed: Move My App is under its legs, Knotty Map further along. */
// prettier-ignore
export function look(which: "knotty-map" | "move-my-app", phone: boolean): Move {
  const rest = resting(phone)
  if (which === "move-my-app") {
    return { lasts: 1340, parts: {
      bodyY: [[98, -6, "out"], [230, 3], [900, 1], [1340, 0]],
      bodyWide: [[120, 0.98], [260, 1.04], [900, 1.02], [1340, 1]],
      bodyTall: [[120, 1.03], [260, 0.96], [900, 0.98], [1340, 1]],
      spine: [[180, -4.8, "out"], [460, -6.0], [900, -5.2], [1340, 0, "out"]],
      headX: [[205, -7], [900, -6], [1340, 0]],
      headY: [[205, 6], [900, 5], [1340, 0]],
      head: [[185, 9.5, "out"], [420, 12.2], [680, 10.2], [920, 11.2], [1340, 0, "out"]],
      nearEar: [[155, 14, "out"], [390, 17], [630, 7], [850, 14], [1340, 0]],
      farEar: [[175, 10], [890, 9], [1340, 0]],
      tail: [[175, 15, "out"], [540, 8], [880, 14], [1340, 0]],
      farArm: [[205, -14, "out"], [890, -11], [1340, 0]],
      nearLeg: [[210, -4.5], [890, -3.5], [1340, 0]],
      farLeg: [[225, -5.5], [900, -4.0], [1340, 0]],
      nearArm: [[185, rest.nearArm - 7], [890, rest.nearArm - 5.5], [1340, rest.nearArm]],
      nearArmX: [[185, rest.nearArmX - 4], [1340, rest.nearArmX]],
      nearArmY: [[185, rest.nearArmY - 3], [1340, rest.nearArmY]],
      paw: [[205, rest.paw + 6], [890, rest.paw + 5], [1340, rest.paw]],
      pupilX: [[160, -4.8, "out"], [940, -4.8], [1340, 0]],
      pupilY: [[160, 5.8, "out"], [940, 5.8], [1340, 0]],
      browY: [[160, -6], [900, -5], [1340, 0]],
      brow: [[160, -8], [900, -7], [1340, 0]],
      surprise: [[90, 0], [165, 1], [520, 0.9], [680, 0]],
      surpriseY: [[90, 10], [180, -2, "back"], [680, -6]]
    },
    eyes: [[510, "blink"], [620, "open"]],
    mouth: [[135, "o"], [940, "rest"]],
    }
  }
  return { lasts: 1400, parts: {
    bodyWide: [[220, 0.965], [960, 0.97], [1400, 1]],
    bodyTall: [[220, 1.045], [960, 1.035], [1400, 1]],
    spine: [[220, -6.5, "out"], [960, -5.6], [1400, 0, "out"]],
    headX: [[245, -9], [960, -7], [1400, 0]],
    headY: [[245, -5], [960, -4], [1400, 0]],
    head: [[245, -11.5, "out"], [620, -9.8], [960, -11.2], [1400, 0, "out"]],
    nearEar: [[195, -15, "out"], [470, -9], [750, -16], [990, -8], [1400, 0]],
    farEar: [[210, -10], [970, -9], [1400, 0]],
    tail: [[245, 16, "out"], [620, 9], [960, 14], [1400, 0]],
    farArm: [[250, -16, "out"], [960, -12], [1400, 0]],
    nearArm: [[240, rest.nearArm - 6.5], [960, rest.nearArm - 5.5], [1400, rest.nearArm]],
    nearArmX: [[240, rest.nearArmX - 3], [1400, rest.nearArmX]],
    nearArmY: [[240, rest.nearArmY - 2], [1400, rest.nearArmY]],
    paw: [[255, rest.paw + 5.5], [960, rest.paw + 4.5], [1400, rest.paw]],
    pupilX: [[180, -5.4, "out"], [980, -5.4], [1400, 0]],
    pupilY: [[180, -3.8, "out"], [980, -3.8], [1400, 0]],
    browY: [[180, -7], [960, -6], [1400, 0]],
    brow: [[180, -11], [960, -9], [1400, 0]],
    surprise: [[100, 0], [180, 1], [540, 0.9], [700, 0]],
    surpriseY: [[100, 10], [195, -2, "back"], [700, -6]]
  },
  eyes: [[570, "blink"], [675, "open"]],
  mouth: [[165, "o"], [980, "rest"]],
  }
}

/** Breathe, blink twice, flick an ear. Under five seconds, so it never needs a pause button. */
// prettier-ignore
export function breathe(phone: boolean): Move {
  const rest = resting(phone)
  return { lasts: 4250, parts: {
    bodyWide: [[950, 0.984], [1950, 1.01], [2950, 0.986], [4250, 1]],
    bodyTall: [[950, 1.026], [1950, 0.99], [2950, 1.022], [4250, 1]],
    spine: [[1020, -1.4], [2100, 0.9], [3100, -1.1], [4250, 0]],
    head: [[1120, -2.2], [2220, 1.5], [3250, -1.4], [4250, 0]],
    nearEar: [[1320, -1], [1460, -15, "out"], [1610, 8, "out"], [1750, -8.5, "out"], [1950, 2.5], [2220, 0], [4250, 0]],
    farEar: [[1380, 0], [1525, -8], [1710, 4.5], [2060, 0], [4250, 0]],
    tail: [[650, 9], [1500, 1], [2450, 11], [3350, 3], [4250, 0]],
    farArm: [[1080, -3.2], [2140, 1.5], [3180, -2.5], [4250, 0]],
    nearLeg: [[1850, 0], [2120, -2.8], [2480, 0], [4250, 0]],
    farLeg: [[1900, 0], [2180, -3.5], [2540, 0], [4250, 0]],
    nearArm: [[1060, rest.nearArm - 1.8], [2120, rest.nearArm + 1.0], [3160, rest.nearArm - 1.4], [4250, rest.nearArm]],
    nearArmX: [[4250, rest.nearArmX]],
    nearArmY: [[4250, rest.nearArmY]],
    paw: [[1080, rest.paw + 1.8], [2140, rest.paw - 0.9], [3180, rest.paw + 1.2], [4250, rest.paw]],
    browY: [[1380, 0], [1500, -3], [1780, 0], [4250, 0]]
  },
  eyes: [[700, "blink"], [815, "open"], [2700, "blink"], [2810, "open"]],
  }
}

/** A pat on the head. */
// prettier-ignore
export function enjoy(phone: boolean): Move {
  const rest = resting(phone)
  return { lasts: 700, parts: {
    bodyTall: [[115, 0.925], [295, 1.035], [700, 1]],
    bodyWide: [[115, 1.065], [295, 0.98], [700, 1]],
    spine: [[115, -3.5], [310, 1.8], [700, 0]],
    head: [[130, -7.5], [335, 3.5], [700, 0]],
    nearEar: [[135, -16], [275, 13], [435, -8], [700, 0]],
    farEar: [[145, -10], [290, 8], [700, 0]],
    tail: [[145, 16, "out"], [350, 3], [535, 10], [700, 0]],
    farArm: [[145, -16], [370, -6], [700, 0]],
    nearLeg: [[155, -4.5], [375, 0], [700, 0]],
    farLeg: [[170, -6.0], [395, 0], [700, 0]],
    nearArm: [[135, rest.nearArm - 6], [700, rest.nearArm]],
    nearArmX: [[700, rest.nearArmX]],
    nearArmY: [[700, rest.nearArmY]],
    paw: [[150, rest.paw + 6], [700, rest.paw]],
    blush: [[120, 0.68], [540, 0.56], [700, 0.16]]
  },
  eyes: [[0, "happy"], [560, "open"]],
  mouth: [[0, "happy"], [560, "rest"]],
  }
}
