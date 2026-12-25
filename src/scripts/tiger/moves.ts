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
  restArm: "deg", restArmX: "px", restArmY: "px", restPaw: "deg",
  reachArm: "deg", reachArmX: "px", reachArmY: "px",
  reachPaw: "deg", reachPawWide: "", reachPawTall: "",
  pupilX: "px", pupilY: "px", blush: "",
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
  /** When the shirt changes during the move, in milliseconds. */
  swap?: number
}

/** The pose between moves. The styles in Tiger.astro start from the same numbers. */
// prettier-ignore
const beside: Pose = {
  bodyX: 0, bodyY: 0, body: 0, bodyWide: 1, bodyTall: 1,
  spine: 0, tail: 0, nearLeg: 0, farLeg: 0,
  headX: 0, headY: 0, head: 0, nearEar: 0, farEar: 0,
  restArm: 0, restArmX: 0, restArmY: 0, restPaw: 0,
  reachArm: 0, reachArmX: 0, reachArmY: 0,
  reachPaw: 0, reachPawWide: 1, reachPawTall: 1,
  pupilX: 0, pupilY: 0, blush: 0,
  sparkle: 0, sparkleSize: 0.5, surprise: 0, surpriseY: 10, tap: 0, pat: 0,
  shadow: 0.22, shadowSize: 1,
}
/** On phones it sits on the box, with its paw lowered toward the lid. */
const onTop: Pose = {
  ...beside,
  reachArm: 10,
  reachArmX: 2,
  reachArmY: 4,
  reachPaw: 4,
}

export const resting = (phone: boolean) => (phone ? onTop : beside)

/** Lean over and push the button down with the paw, clear of the words. */
// prettier-ignore
export function press(quick: boolean): Move {
  if (quick) {
    return { lasts: 380, parts: {
      bodyX: [[48, -4], [118, -6, "in"], [190, -5], [380, 0, "out"]],
      bodyWide: [[48, 0.97], [118, 1.036, "out"], [245, 0.99], [380, 1]],
      bodyTall: [[48, 1.036], [118, 0.955, "out"], [245, 1.014], [380, 1]],
      bodyY: [[48, -4], [118, 5, "in"], [190, 4], [380, 0, "out"]],
      spine: [[48, -3.4, "out"], [118, 3.2, "in"], [190, 2.8], [295, -1.0, "out"], [380, 0]],
      headX: [[62, -5], [146, -4], [380, 0]],
      headY: [[62, -3], [146, 5, "out"], [380, 0]],
      head: [[62, -4.0], [146, 3.6, "out"], [265, -1.6], [380, 0]],
      nearEar: [[76, -10], [168, 9], [290, -3.5], [380, 0]],
      farEar: [[76, -7], [168, 7], [290, -2.5], [380, 0]],
      tail: [[66, 10, "out"], [158, -3, "out"], [275, 6], [380, 0]],
      restArm: [[60, -4], [140, 10, "out"], [380, 0]],
      restPaw: [[66, -4], [150, 8, "out"], [380, 0]],
      nearLeg: [[148, -2.5], [380, 0]],
      farLeg: [[160, -3], [380, 0]],
      reachArm: [[48, -10, "out"], [115, 2.5, "in"], [190, 2.0], [300, -1.5, "out"], [380, 0]],
      reachArmX: [[48, -10], [115, -10, "in"], [190, -9], [380, 0, "out"]],
      reachArmY: [[48, -8], [115, 4, "in"], [190, 3], [380, 0, "out"]],
      reachPaw: [[54, -8], [118, 4.5, "in"], [194, 3.5], [300, -2], [380, 0]],
      reachPawWide: [[48, 0.97], [120, 0.91], [200, 0.94], [380, 1]],
      reachPawTall: [[48, 1.03], [120, 1.09], [200, 1.05], [380, 1]],
      pupilX: [[48, 5], [140, 7], [380, 0]],
      pupilY: [[48, 2], [140, 5], [380, 0]],
      blush: [[118, 0.42], [380, 0]],
      tap: [[105, 0], [120, 0.95], [190, 0.85], [245, 0]]
    },
    eyes: [[108, "squint"], [220, "open"]],
    mouth: [[0, "press"], [260, "rest"]],
    }
  }
  return { lasts: 580, parts: {
    bodyX: [[92, -6], [174, -8, "in"], [265, -7], [430, -2], [580, 0]],
    bodyWide: [[92, 0.966], [174, 1.042, "out"], [280, 1.018], [435, 0.988], [580, 1]],
    bodyTall: [[92, 1.042], [174, 0.950, "out"], [280, 0.980], [435, 1.016], [580, 1]],
    bodyY: [[92, -5, "out"], [174, 6, "in"], [265, 5], [430, -2, "out"], [580, 0]],
    spine: [[92, -4.4, "out"], [174, 3.6, "in"], [265, 3.1], [425, -1.2, "out"], [580, 0]],
    headX: [[112, -6], [202, -5], [580, 0]],
    headY: [[112, -4], [202, 6, "out"], [315, 3], [580, 0]],
    head: [[112, -5.2, "out"], [206, 4.0, "out"], [315, 2.4], [455, -1.8, "out"], [580, 0]],
    nearEar: [[132, -12, "out"], [232, 11, "out"], [380, -5], [495, 2.5], [580, 0]],
    farEar: [[132, -9, "out"], [232, 8.5, "out"], [390, -3.5], [580, 0]],
    tail: [[118, 13, "out"], [228, -4, "out"], [390, 8], [505, 2], [580, 0]],
    restArm: [[106, -5, "out"], [196, 13, "out"], [360, 4], [470, -2], [580, 0]],
    restPaw: [[116, -5], [210, 10, "out"], [370, 3], [580, 0]],
    nearLeg: [[110, 0], [214, -3, "out"], [385, 0], [580, 0]],
    farLeg: [[120, 0], [228, -3.8, "out"], [400, 0], [580, 0]],
    reachArm: [[92, -13, "out"], [170, 3.5, "in"], [262, 2.8], [425, -2.0, "out"], [580, 0]],
    reachArmX: [[92, -12, "out"], [170, -10, "in"], [262, -9], [435, -3], [580, 0]],
    reachArmY: [[92, -10, "out"], [170, 5, "in"], [262, 4], [435, -2], [580, 0]],
    reachPaw: [[100, -10, "out"], [174, 5.5, "in"], [268, 4.5], [430, -2.5], [580, 0]],
    reachPawWide: [[92, 0.96], [176, 0.90, "out"], [272, 0.93], [430, 1.01], [580, 1]],
    reachPawTall: [[92, 1.04], [176, 1.11, "out"], [272, 1.06], [430, 0.99], [580, 1]],
    pupilX: [[92, 6], [175, 8], [430, 0]],
    pupilY: [[92, 2], [175, 6], [430, 0]],
    blush: [[165, 0.45], [430, 0]],
    tap: [[155, 0], [175, 1], [250, 0.9], [315, 0]],
    shadowSize: [[92, 0.96], [174, 1.05], [580, 1]]
  },
  eyes: [[158, "squint"], [295, "open"]],
  mouth: [[75, "press"], [360, "rest"]],
  }
}

/** Phones: the button is below, out of reach, so pat the top of the box in time with it. */
// prettier-ignore
export function pat(quick: boolean): Move {
  if (quick) {
    return { lasts: 380, parts: {
      bodyWide: [[48, 0.97], [118, 1.055, "out"], [245, 0.988], [380, 1]],
      bodyTall: [[48, 1.036], [118, 0.936, "out"], [245, 1.016], [380, 1]],
      bodyY: [[48, -3], [118, 5, "in"], [190, 4], [380, 0, "out"]],
      spine: [[48, -3.2, "out"], [118, 5.0, "in"], [190, 4.2], [380, 0, "out"]],
      head: [[60, 5.5, "out"], [144, 10.5, "out"], [245, 7], [380, 0, "out"]],
      headY: [[60, 2], [144, 6], [380, 0]],
      nearEar: [[74, -9], [168, 9], [380, 0]],
      farEar: [[74, -6], [168, 7], [380, 0]],
      tail: [[62, 11, "out"], [156, -3], [275, 6], [380, 0]],
      restArm: [[142, 11, "out"], [380, 0]],
      reachArm: [[48, -10, "out"], [116, 12, "in"], [190, 11], [380, 10, "out"]],
      reachArmX: [[48, -4], [116, 6, "in"], [380, 2]],
      reachArmY: [[48, -6], [116, 7, "in"], [380, 4]],
      reachPaw: [[52, -8], [118, 3, "in"], [192, 2.5], [380, 4]],
      reachPawWide: [[48, 0.97], [120, 1.09], [205, 1.04], [380, 1]],
      reachPawTall: [[48, 1.03], [120, 0.89], [205, 0.95], [380, 1]],
      pupilX: [[48, 5], [240, 6], [380, 0]],
      pupilY: [[48, 7], [240, 8], [380, 0]],
      blush: [[118, 0.42], [380, 0]],
      pat: [[106, 0], [122, 0.95], [195, 0.85], [255, 0]]
    },
    eyes: [[110, "squint"], [225, "open"]],
    mouth: [[0, "press"], [265, "rest"]],
    }
  }
  return { lasts: 580, parts: {
    bodyWide: [[95, 0.968], [176, 1.06, "out"], [285, 1.022], [440, 0.988], [580, 1]],
    bodyTall: [[95, 1.04], [176, 0.932, "out"], [285, 0.975], [440, 1.016], [580, 1]],
    bodyY: [[95, -4], [176, 6, "in"], [268, 5], [580, 0, "out"]],
    spine: [[95, -3.8, "out"], [176, 5.5, "in"], [268, 4.6], [430, -1.2, "out"], [580, 0]],
    headY: [[105, 2], [202, 7, "out"], [335, 4], [580, 0]],
    head: [[105, 6.5, "out"], [206, 11.5, "out"], [335, 8], [465, -1.6, "out"], [580, 0]],
    nearEar: [[126, -11, "out"], [232, 11, "out"], [385, -4.5], [495, 2.5], [580, 0]],
    farEar: [[126, -8], [232, 8.5], [405, -2.5], [580, 0]],
    tail: [[112, 13, "out"], [228, -3, "out"], [395, 8], [505, 2], [580, 0]],
    restArm: [[108, -4], [202, 13, "out"], [440, -1.5], [580, 0]],
    nearLeg: [[212, -2.5], [580, 0]],
    farLeg: [[226, -3], [580, 0]],
    reachArm: [[95, -14, "out"], [174, 12, "in"], [266, 11], [425, 8, "out"], [580, 10]],
    reachArmX: [[95, -5], [174, 7, "in"], [266, 6], [580, 2]],
    reachArmY: [[95, -8, "out"], [174, 7, "in"], [266, 6], [580, 4]],
    reachPaw: [[102, -10, "out"], [178, 3, "in"], [272, 2.5], [430, 2], [580, 4]],
    reachPawWide: [[95, 0.96], [178, 1.10, "out"], [274, 1.05], [430, 0.99], [580, 1]],
    reachPawTall: [[95, 1.04], [178, 0.88, "out"], [274, 0.94], [430, 1.01], [580, 1]],
    pupilX: [[90, 5], [340, 6], [580, 0]],
    pupilY: [[90, 7.5], [340, 8.5], [580, 0]],
    blush: [[165, 0.45], [430, 0]],
    pat: [[156, 0], [176, 1], [255, 0.9], [325, 0]],
    shadowSize: [[95, 0.97], [176, 1.05], [580, 1]]
  },
  eyes: [[160, "squint"], [295, "open"]],
  mouth: [[80, "press"], [365, "rest"]],
  }
}

/** Two bouncy hops with both paws flung out clear of the face. */
// prettier-ignore
export function celebrate(phone: boolean): Move {
  const rest = resting(phone)
  return { lasts: 1920, parts: {
    bodyX: [[175, -14], [375, -12], [575, -14], [785, -10], [1000, -10], [1320, -4], [1920, 0]],
    bodyY: [[175, 10, "inOut"], [375, phone ? -18 : -42, "out"], [575, 8, "in"], [785, phone ? -14 : -34, "out"], [990, 7, "in"], [1180, -8, "out"], [1380, 2], [1920, 0]],
    body: [[175, -2.0], [375, 2.2], [575, -2.4], [785, 2.4], [1000, -1.5], [1320, 0.8], [1920, 0]],
    bodyWide: [[175, 1.10], [375, 0.92], [575, 1.09], [785, 0.93], [990, 1.06], [1200, 0.98], [1920, 1]],
    bodyTall: [[175, 0.88], [375, 1.10], [575, 0.90], [785, 1.085], [990, 0.93], [1200, 1.025], [1920, 1]],
    spine: [[175, 3.6, "inOut"], [375, -5.0, "out"], [575, 2.8], [785, -5.4, "out"], [995, 2.0], [1280, -2.8], [1620, 1.0], [1920, 0]],
    headY: [[195, 6], [405, -6, "out"], [600, 5], [815, -5, "out"], [1050, 2], [1920, 0]],
    head: [[195, 4.5], [405, -8.5, "out"], [605, -2.0], [815, -9.5, "out"], [1055, -3.5], [1380, -3.0], [1680, 1.4], [1920, 0]],
    nearEar: [[210, -14], [420, 14], [610, -12], [830, 15], [1040, -10], [1250, 10], [1500, -5], [1720, 2.5], [1920, 0]],
    farEar: [[215, 14], [425, -14], [615, 12], [835, -15], [1045, 10], [1255, -10], [1505, 5], [1725, -2.5], [1920, 0]],
    tail: [[165, 4], [310, 18], [440, -6], [585, 17], [745, -5], [895, 18], [1065, 2], [1270, 14], [1530, 4], [1920, 0]],
    nearLeg: [[175, -2], [405, 6.5, "out"], [575, -2, "in"], [810, 6.0, "out"], [990, -1.5, "in"], [1195, 3.5], [1380, 0], [1920, 0]],
    farLeg: [[175, -2], [420, 7.0, "out"], [585, -2.5, "in"], [825, 6.5, "out"], [1000, -2, "in"], [1215, 4.0], [1400, 0], [1920, 0]],
    restArm: [[175, -4], [375, 42, "out"], [575, 20], [785, 46, "out"], [1000, 22], [1260, 32], [1560, 10], [1760, -2], [1920, 0]],
    restPaw: [[190, -4], [400, 18, "out"], [595, 6], [810, 20, "out"], [1020, 6], [1290, 14], [1600, 3], [1920, 0]],
    reachArm: [[175, rest.reachArm + 4], [375, -36, "out"], [575, -22], [785, -40, "out"], [1000, -22], [1260, -28], [1560, -10], [1770, rest.reachArm + 2], [1920, rest.reachArm]],
    reachArmX: [[175, rest.reachArmX - 10], [375, -10], [575, -12], [785, -10], [1000, -10], [1260, -8], [1920, rest.reachArmX]],
    reachArmY: [[175, rest.reachArmY + 2], [375, -4], [785, -5], [1260, -2], [1920, rest.reachArmY]],
    reachPaw: [[190, rest.reachPaw + 2], [400, -18, "out"], [595, -8], [810, -20, "out"], [1020, -8], [1290, -14], [1640, rest.reachPaw - 2], [1920, rest.reachPaw]],
    blush: [[185, 0.72], [1580, 0.68], [1920, 0]],
    sparkle: [[210, 0], [340, 1], [640, 0.75], [840, 1], [1420, 0.85], [1700, 0]],
    sparkleSize: [[210, 0.35], [375, 1.15, "back"], [640, 0.92], [840, 1.12, "back"], [1460, 0.95], [1700, 0.4]],
    shadowSize: [[175, 1.10], [375, 0.72], [575, 1.08], [785, 0.76], [990, 1.05], [1920, 1]],
    shadow: [[175, 0.28], [375, 0.10], [575, 0.26], [785, 0.12], [990, 0.24], [1920, 0.22]]
  },
  eyes: [[180, "happy"], [1650, "open"]],
  mouth: [[180, "happy"], [1650, "rest"]],
  }
}

/** Sit back, gasp, shake the head, then settle the paw back down. */
// prettier-ignore
export function startle(phone: boolean): Move {
  const rest = resting(phone)
  return { lasts: 960, parts: {
    bodyX: [[135, -6], [365, -8], [690, -4], [960, 0]],
    bodyY: [[110, -10, "out"], [270, 3], [960, 0]],
    bodyWide: [[135, 0.945], [365, 1.042], [690, 1.018], [960, 1]],
    bodyTall: [[135, 1.058], [365, 0.958], [690, 0.982], [960, 1]],
    spine: [[135, -5.5, "out"], [380, -2.0], [690, 2.0], [960, 0]],
    head: [[150, -7.5, "out"], [330, 5.5], [505, -4.0], [700, 2.8], [960, 0]],
    headY: [[150, -5], [340, 3], [960, 0]],
    nearEar: [[165, -15, "out"], [375, -8], [575, 9, "out"], [775, -3], [960, 0]],
    farEar: [[165, 15, "out"], [375, 8], [575, -9, "out"], [775, 3], [960, 0]],
    tail: [[185, 16, "out"], [490, -2], [750, 9], [960, 0]],
    restArm: [[160, 20, "out"], [440, 8], [720, -2], [960, 0]],
    restPaw: [[175, 10, "out"], [460, 4], [960, 0]],
    nearLeg: [[165, -4], [420, 0], [960, 0]],
    farLeg: [[180, -5], [440, 0], [960, 0]],
    reachArm: [[145, phone ? -6 : -16, "out"], [545, phone ? 2 : -7], [690, phone ? 14 : 3, "in"], [790, phone ? 12 : 1.5], [960, rest.reachArm]],
    reachArmX: [[145, rest.reachArmX - 8], [505, rest.reachArmX - 8], [690, rest.reachArmX - 4], [960, rest.reachArmX]],
    reachArmY: [[145, rest.reachArmY - 6], [690, rest.reachArmY + 3], [960, rest.reachArmY]],
    reachPaw: [[165, rest.reachPaw - 10], [695, rest.reachPaw + 4], [960, rest.reachPaw]],
    shadowSize: [[110, 0.90], [270, 1.04], [960, 1]]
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
      bodyX: [[260, -8], [900, -5], [1340, 0]],
      bodyY: [[98, -7, "out"], [235, 3], [900, 1], [1340, 0]],
      bodyWide: [[120, 0.975], [260, 1.045], [900, 1.02], [1340, 1]],
      bodyTall: [[120, 1.032], [260, 0.958], [900, 0.98], [1340, 1]],
      spine: [[180, -4.2, "out"], [460, -5.2], [900, -4.5], [1340, 0, "out"]],
      headX: [[205, -7], [900, -6], [1340, 0]],
      headY: [[205, 8], [900, 7], [1340, 0]],
      head: [[190, -6.5, "out"], [440, -8.2], [700, -6.8], [920, -7.5], [1340, 0, "out"]],
      nearEar: [[160, 12, "out"], [400, 15], [640, 6], [860, 12], [1340, 0]],
      farEar: [[175, -10], [890, -9], [1340, 0]],
      tail: [[175, 15, "out"], [540, 6], [880, 13], [1340, 0]],
      restArm: [[205, 14, "out"], [890, 10], [1340, 0]],
      restPaw: [[220, 8], [890, 6], [1340, 0]],
      nearLeg: [[210, -4.5], [890, -3.5], [1340, 0]],
      farLeg: [[225, -5.5], [900, -4.0], [1340, 0]],
      reachArm: [[185, rest.reachArm - 9], [890, rest.reachArm - 7], [1340, rest.reachArm]],
      reachArmX: [[185, rest.reachArmX - 6], [1340, rest.reachArmX]],
      reachArmY: [[185, rest.reachArmY - 3], [1340, rest.reachArmY]],
      reachPaw: [[205, rest.reachPaw - 6], [890, rest.reachPaw - 5], [1340, rest.reachPaw]],
      pupilX: [[160, -9, "out"], [940, -9], [1340, 0]],
      pupilY: [[160, 9, "out"], [940, 9], [1340, 0]],
      surprise: [[90, 0], [165, 1], [520, 0.9], [680, 0]],
      surpriseY: [[90, 12], [180, -3, "back"], [680, -8]]
    },
    eyes: [[510, "blink"], [620, "open"]],
    mouth: [[135, "o"], [940, "rest"]],
    }
  }
  return { lasts: 1400, parts: {
    bodyWide: [[220, 0.962], [960, 0.97], [1400, 1]],
    bodyTall: [[220, 1.046], [960, 1.036], [1400, 1]],
    spine: [[220, -5.5, "out"], [960, -4.8], [1400, 0, "out"]],
    headX: [[245, -12], [960, -10], [1400, 0]],
    headY: [[245, -5], [960, -4], [1400, 0]],
    head: [[245, -9.5, "out"], [620, -8.2], [960, -9.2], [1400, 0, "out"]],
    nearEar: [[195, -13, "out"], [470, -7], [750, -14], [990, -7], [1400, 0]],
    farEar: [[210, -10], [970, -9], [1400, 0]],
    tail: [[245, 16, "out"], [620, 8], [960, 14], [1400, 0]],
    restArm: [[250, 16, "out"], [960, 12], [1400, 0]],
    restPaw: [[265, 8], [960, 6], [1400, 0]],
    reachArm: [[240, rest.reachArm - 8], [960, rest.reachArm - 6.5], [1400, rest.reachArm]],
    reachArmX: [[240, rest.reachArmX - 4], [1400, rest.reachArmX]],
    reachArmY: [[240, rest.reachArmY - 2], [1400, rest.reachArmY]],
    reachPaw: [[255, rest.reachPaw - 5], [960, rest.reachPaw - 4], [1400, rest.reachPaw]],
    pupilX: [[180, -11, "out"], [980, -11], [1400, 0]],
    pupilY: [[180, -5, "out"], [980, -5], [1400, 0]],
    surprise: [[100, 0], [180, 1], [540, 0.9], [700, 0]],
    surpriseY: [[100, 12], [195, -3, "back"], [700, -8]]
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
    bodyWide: [[950, 0.984], [1950, 1.014], [2950, 0.986], [4250, 1]],
    bodyTall: [[950, 1.024], [1950, 0.988], [2950, 1.022], [4250, 1]],
    spine: [[1020, -1.4], [2100, 0.9], [3100, -1.1], [4250, 0]],
    head: [[1120, -2.4], [2220, 1.6], [3250, -1.5], [4250, 0]],
    nearEar: [[1320, -1], [1460, -14, "out"], [1610, 8, "out"], [1750, -8, "out"], [1950, 2.5], [2220, 0], [4250, 0]],
    farEar: [[1380, 0], [1525, 7], [1710, -4], [2060, 0], [4250, 0]],
    tail: [[650, 9], [1500, 1], [2450, 11], [3350, 3], [4250, 0]],
    restArm: [[1080, 3.5], [2140, -1.5], [3180, 2.5], [4250, 0]],
    nearLeg: [[1850, 0], [2120, -2.8], [2480, 0], [4250, 0]],
    farLeg: [[1900, 0], [2180, -3.4], [2540, 0], [4250, 0]],
    reachArm: [[1060, rest.reachArm - 2.0], [2120, rest.reachArm + 1.2], [3160, rest.reachArm - 1.5], [4250, rest.reachArm]],
    reachArmX: [[4250, rest.reachArmX]],
    reachArmY: [[4250, rest.reachArmY]],
    reachPaw: [[1080, rest.reachPaw - 1.8], [2140, rest.reachPaw + 1.0], [3180, rest.reachPaw - 1.2], [4250, rest.reachPaw]],
  },
  eyes: [[700, "blink"], [815, "open"], [2700, "blink"], [2810, "open"]],
  }
}

/** A pat on the head, squishing down for a quick shirt change before springing back up. */
// prettier-ignore
export function enjoy(phone: boolean): Move {
  const rest = resting(phone)
  return { lasts: 720, swap: 260, parts: {
    bodyX: [[245, -18, "inOut"], [445, -4, "out"], [720, 0]],
    bodyTall: [[245, 0.87, "inOut"], [445, 1.055, "out"], [720, 1]],
    bodyWide: [[245, 1.11, "inOut"], [445, 0.96, "out"], [720, 1]],
    bodyY: [[245, 6], [445, -7, "out"], [720, 0]],
    spine: [[250, -3.2], [455, 2.2, "out"], [720, 0]],
    headY: [[260, 15, "inOut"], [470, -5, "out"], [720, 0]],
    head: [[260, -6.5, "inOut"], [475, 4.5, "out"], [720, 0]],
    nearEar: [[255, -16, "out"], [445, 13, "out"], [590, -5], [720, 0]],
    farEar: [[255, 16, "out"], [445, -13, "out"], [590, 5], [720, 0]],
    tail: [[240, 15, "out"], [440, -3], [585, 9], [720, 0]],
    restArm: [[250, 14], [450, 24, "out"], [720, 0]],
    restPaw: [[260, 8], [465, 12, "out"], [720, 0]],
    nearLeg: [[245, -4.5], [460, 2], [720, 0]],
    farLeg: [[255, -5.5], [475, 2.5], [720, 0]],
    reachArm: [[250, rest.reachArm - 18], [450, rest.reachArm - 18, "out"], [720, rest.reachArm]],
    reachArmX: [[250, rest.reachArmX - 12], [450, rest.reachArmX - 8], [720, rest.reachArmX]],
    reachArmY: [[720, rest.reachArmY]],
    reachPaw: [[260, rest.reachPaw - 10], [465, rest.reachPaw - 10, "out"], [720, rest.reachPaw]],
    blush: [[180, 0.72], [560, 0.62], [720, 0]],
    shadowSize: [[245, 1.09], [445, 0.94], [720, 1]]
  },
  eyes: [[0, "happy"], [580, "open"]],
  mouth: [[0, "happy"], [580, "rest"]],
  }
}
