/** The recurring characters: cardboard robots and Flori. */
import { box, cut, ellipse, line, poly } from './path'
import { type Paper, colors, darker, lighter, mix, place } from './paper'

/** A shape with visible thickness, like a cardboard box seen from the front
    right: copies of the outline, stepped back to the upper left. */
const block = (p: Paper, d: string, color: string, depth: number) =>
  p.group(
    Array.from({ length: depth / 2 }, (_, i) => {
      const back = depth - i * 2
      return `<g transform="translate(${-back} ${-back * 0.34})">${p.sheet(d, darker(color, 0.24), 0)}</g>`
    }).join('') +
      p.sheet(d, [lighter(color, 0.1), darker(color, 0.05)], 0) +
      p.stroke(d, lighter(color, 0.45), 2, { opacity: 0.55 }),
    1,
  )

const HEADS = {
  box: box(-72, -48, 144, 96, 12),
  round: cut('-70,48! -76,0 -56,-44 0,-62 56,-44 76,0 70,48!'),
  hex: poly('-42,-56 42,-56 80,0 42,54 -42,54 -80,0'),
  cone: cut('-84,52! -46,-30 0,-92! 46,-30 84,52!'),
  tall: box(-56, -66, 112, 118, 26),
}
export type RobotHead = keyof typeof HEADS
export type RobotMood = 'calm' | 'happy' | 'stern' | 'talking'

interface Robot {
  color?: string
  head?: RobotHead
  mood?: RobotMood
  top?: 'lamp' | 'antenna' | 'crown' | 'none'
  base?: 'wheels' | 'legs' | 'none'
  /** Head tilt in degrees. */
  tilt?: number
  /** Where the eyes look, -1 to 1 each. */
  look?: [x: number, y: number]
  /** A hood in this colour, for the one who checks everyone's work. */
  hood?: string
}

/** A cardboard robot, about 320 tall, standing on 0,0. Arms are separate. */
export function robot(p: Paper, options: Robot = {}) {
  const {
    color = colors.card,
    head = 'box',
    mood = 'calm',
    top = 'none',
    base = 'wheels',
    tilt = 0,
    look = [0, 0],
    hood,
  } = options
  const hole = mix(colors.ink, '#5a3620', 0.35)

  const wheel = (x: number) =>
    p.sheet(ellipse(x - 9, -24, 25), darker(colors.corrugated, 0.12), 1) +
    p.sheet(
      ellipse(x, -24, 25),
      [lighter(colors.card, 0.1), darker(colors.card, 0.1)],
      1,
    ) +
    p.sheet(ellipse(x, -24, 7.5), hole, 0)
  const bases = {
    wheels:
      p.sheet(box(-62, -46, 124, 38, 16), darker(colors.corrugated, 0.35), 1) +
      p.stroke('M-40,-44H46M-40,-6H46', colors.corrugated, 6, { dash: '5 7' }) +
      wheel(-46) +
      wheel(48),
    legs: [-32, 30]
      .map(
        (x) =>
          p.sheet(box(x - 11, -54, 22, 46), darker(color, 0.35), 1) +
          p.sheet(
            cut(
              `${x - 22},0! ${x - 20},-16 ${x},-22 ${x + 22},-14 ${x + 26},0!`,
            ),
            [lighter(color, 0.05), darker(color, 0.15)],
            1,
          ),
      )
      .join(''),
    none: '',
  }

  const [lx, ly] = [look[0] * 9, look[1] * 7]
  const eyes = {
    calm: p.sheet(
      ellipse(-28 + lx, ly, 10, 11.5) + ellipse(28 + lx, ly, 10, 11.5),
      hole,
      0,
    ),
    happy: p.stroke(
      `M${-42 + lx},${5 + ly}q13,-20 26,0M${16 + lx},${5 + ly}q13,-20 26,0`,
      hole,
      8,
    ),
    talking: '',
    stern: '',
  }
  eyes.talking = eyes.calm + p.sheet(ellipse(lx, 27 + ly, 11, 9), hole, 0)
  eyes.stern =
    eyes.calm +
    p.stroke(
      `M${-46 + lx},${-24 + ly}L${-16 + lx},${-13 + ly}M${46 + lx},${-24 + ly}L${16 + lx},${-13 + ly}`,
      hole,
      8,
    )
  const face =
    mood === 'happy'
      ? p.stroke(`M${-13 + lx},${22 + ly}q13,13 26,0`, hole, 6)
      : ''

  const crest = { box: -48, round: -60, hex: -56, cone: -62, tall: -66 }[head]
  const tops = {
    lamp:
      p.glow(0, crest - 14, 110, '#ffdf80', 0.55) +
      p.sheet(
        cut(
          `-30,${crest + 1}! -27,${crest - 24} 0,${crest - 38} 27,${crest - 24} 30,${crest + 1}!`,
        ),
        ['#fffbd0', '#fde97a'],
        1,
      ),
    antenna:
      p.stroke(`M0,${crest}V${crest - 34}`, darker(color, 0.4), 7) +
      p.sheet(ellipse(0, crest - 42, 13), ['#f6b25e', colors.coral], 1),
    crown:
      p.sheet(
        cut(
          `-46,${crest + 10}! -56,${crest - 46}! -26,${crest - 18}! 0,${crest - 62}! 26,${crest - 18}! 56,${crest - 46}! 46,${crest + 10}!`,
        ),
        ['#fbd98a', colors.ochre],
        1,
      ) +
      p.sheet(
        [-56, 0, 56].map((x) => ellipse(x, crest - (x ? 50 : 66), 8)).join(''),
        colors.coral,
        1,
      ),
    none: '',
  }

  const skull = hood
    ? // the hood stands around a face in shadow
      block(
        p,
        cut('-86,66! -92,0 -70,-58 -22,-92 34,-122! 40,-88 78,-50 92,6 86,66!'),
        hood,
        14,
      ) +
      p.sheet(
        cut('-60,58! -66,8 -48,-36 0,-56 48,-36 66,8 60,58!'),
        [darker(hood, 0.62), darker(hood, 0.5)],
        0,
      ) +
      p.sheet(
        ellipse(-24 + lx, 4 + ly, 11, 12) + ellipse(28 + lx, 4 + ly, 11, 12),
        '#ffe9a8',
        0,
      ) +
      p.stroke(
        `M${-42 + lx},${-20 + ly}L${-10 + lx},${-9 + ly}M${46 + lx},${-20 + ly}L${14 + lx},${-9 + ly}`,
        darker(hood, 0.8),
        9,
      )
    : block(p, HEADS[head], color, 18) + eyes[mood] + face

  return (
    p.ground(0, 0, 84) +
    bases[base] +
    p.sheet(box(-20, -172, 40, 30, 4), darker(color, 0.45), 0) +
    block(p, box(-58, -150, 120, 106, 10), hood ?? color, 20) +
    (hood
      ? p.stroke(line('-6,-148 -2,-110 -6,-46'), darker(hood, 0.35), 4, {
          opacity: 0.7,
        })
      : p.sheet(box(-32, -128, 70, 48, 5), mix(colors.blue, color, 0.15), 1) +
        p.sheet(ellipse(-13, -104, 11), colors.ochre, 1) +
        p.sheet(ellipse(19, -104, 11), colors.lilac, 1)) +
    place(
      hood ? skull : top === 'crown' ? skull + tops.crown : tops[top] + skull,
      { x: 0, y: -212, rotate: tilt },
    )
  )
}

/** A robot's arm along the points, in the robot's own coordinates, ending in
    a gripper that opens along the last stretch. Shoulders: about ±62,-128. */
export function robotArm(
  p: Paper,
  points: string,
  color: string = colors.card,
) {
  const nodes = points
    .trim()
    .split(/\s+/)
    .map((point) => point.replace('!', '').split(',').map(Number))
  const [from, to] = [nodes.at(-2)!, nodes.at(-1)!]
  const angle = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI
  return p.group(
    p.stroke(line(points), darker(color, 0.3), 17) +
      p.stroke(line(points), darker(color, 0.12), 11) +
      place(
        p.sheet(
          cut(
            '-14,-12! 6,-20 28,-20 36,-12! 20,-8 12,0 20,8 36,12! 28,20 6,20 -14,12!',
          ),
          [lighter(color, 0.12), color],
          0,
        ),
        { x: to[0], y: to[1], rotate: angle },
      ),
    1,
  )
}

/** Turns day colours of skin and hoodie into the scene's light. */
export type Tone = (hex: string) => string
const asIs: Tone = (hex) => hex

const HOODIE = '#bd8cbb'

/**
 * Flori's head from behind, turned to the right, with the hood of the jumper.
 * 0,0 is the middle of the neck; about 250 tall. Draw the body first.
 */
export function floriFromBehind(p: Paper, { tilt = 0, tone = asIs } = {}) {
  const skin = tone(colors.skin)
  const frame = '#29272a'
  const headShape = cut(
    '-82,10! -80,-25 -75,-52 -79,-75 -94,-91 -106,-110 -115,-136 -115,-162 -105,-189 -87,-211 -66,-227 -42,-238 -10,-244 21,-239 45,-224 61,-207 69,-190 70,-174 75,-162 81,-149 87,-133 89,-121 90,-106 90,-89 85,-74! 48,-48 46,-25 50,10!',
  )
  const ear = cut(
    '16,-183 26,-183 34,-177 39,-164 44,-150 47,-136 47,-126 42,-121 33,-124 22,-135 14,-151 10,-168',
  )
  const head =
    // nose, peeking out
    p.sheet(
      cut('76,-152! 87,-145 95,-138 97,-131 93,-125 85,-123!'),
      darker(skin, 0.05),
      0,
    ) +
    p.sheet(headShape, [lighter(skin, 0.1), darker(skin, 0.05)], 2) +
    p.inside(
      headShape,
      p.shade(
        cut('-120,-40! 0,-20 90,-60! 90,40! -120,40!'),
        0.2,
        16,
        '#8a2f1a',
      ),
    ) +
    p.sheet(
      cut(
        '35,-120! 40,-96 49,-75 62,-60 75,-57 85,-61 91,-69 93,-81 93,-94 94,-104 93,-114 84,-131! 84,-121 82,-109 76,-99 67,-97 55,-101 42,-113',
      ),
      ['#7a5a4c', '#40332f', '#352b2a'],
      0,
    ) +
    p.inside(
      headShape,
      p.sheet(
        cut('48,-189! 51,-200 57,-206 72,-210! 61,-202 54,-196'),
        '#4d403d',
        0,
      ),
    ) +
    p.stroke(line('10,-167 9,-158 11,-150'), frame, 6) +
    p.stroke(
      line('69,-179! 85,-187! 90,-165 90,-156 85,-152 81,-149!'),
      frame,
      5,
    ) +
    p.sheet(
      cut('21,-185! 80,-195! 86,-195 89,-192 91,-186! 87,-184! 29,-178!'),
      frame,
      0,
    ) +
    p.sheet(ear, lighter(skin, 0.06), 1) +
    p.stroke(
      line('38,-133 27,-148 21,-163 23,-174 30,-175 35,-164'),
      darker(skin, 0.25),
      3,
      { opacity: 0.6 },
    )
  const cloth = tone(HOODIE)
  const hood =
    p.sheet(
      cut(
        '-107,-16! -108,-25 -102,-37 -90,-45 -70,-49 -40,-50 -11,-49 18,-43 45,-35 68,-22! 42,-3! -87,5!',
      ),
      darker(cloth, 0.55),
      1,
    ) +
    p.sheet(
      cut(
        '-82,-45! -94,-39 -99,-28 -94,-18 -80,-12 -63,-15 -37,-24 -11,-33 15,-37 42,-35 62,-26 79,-10! 56,1! 18,26! -29,50! -87,56! -115,43 -127,15 -122,-12 -106,-33',
      ),
      [darker(cloth, 0.32), darker(cloth, 0.42)],
      2,
    ) +
    p.sheet(
      cut(
        '-122,-6! -127,12 -124,28 -113,42 -94,47 -70,45 -39,35 -8,18 21,-3 46,-14 70,-15 90,-3 107,25! 86,14 62,12 39,24 9,50 -20,74 -46,87 -65,92 -85,86 -103,70 -117,46 -125,22',
      ),
      [lighter(cloth, 0.06), cloth],
      2,
    )
  return place(head, { x: 0, y: 0, rotate: tilt }) + hood
}

/** An open hand from behind, fingers up, thumb to the right. Wrist at 0,0. */
const openHand = (p: Paper, skin: string) =>
  p.group(
    // little finger to index finger, then the thumb: one stroke each
    p.stroke('M-17,-44Q-28,-62 -43,-84', skin, 14.5) +
      p.stroke('M-10,-56Q-15,-84 -22,-110', skin, 16) +
      p.stroke('M3,-58Q4,-90 3,-121', skin, 16.5) +
      p.stroke('M15,-54Q20,-82 28,-108', skin, 16) +
      p.stroke('M12,-16Q36,-28 52,-58', skin, 17.5) +
      p.sheet(
        cut('-20,6! -22,-14 -26,-40 -20,-58 0,-66 20,-60 25,-42 25,-14 22,6!'),
        skin,
        0,
      ),
    1,
  ) +
  p.stroke(
    line('-18,-56 -16,-46') + line('-3,-61 -3,-50') + line('11,-60 10,-49'),
    darker(skin, 0.25),
    2.5,
    { opacity: 0.8 },
  ) +
  p.stroke(line('27,-26 18,-22 12,-12'), darker(skin, 0.25), 2.5, {
    opacity: 0.7,
  })

/** A fist from behind that holds a stick, thumb to the left. Wrist at 0,0. */
const fistWithStick = (p: Paper, skin: string, stick: string) =>
  p.sheet(
    cut('-20,-14 -36,-36 -38,-58 -28,-72 -18,-66 -14,-40'),
    darker(skin, 0.06),
    1,
  ) +
  stick +
  p.sheet(
    cut(
      '-21,6! -26,-22 -27,-44 -24,-60 -14,-67 -4,-64! 4,-70 13,-66! 20,-67 27,-59! 33,-56 35,-44 32,-26 24,6!',
    ),
    [lighter(skin, 0.12), skin],
    1,
  ) +
  p.stroke(
    line('-4,-64 -5,-50 -8,-42') +
      line('13,-66 12,-51 9,-43') +
      line('27,-59 25,-47 22,-40'),
    darker(skin, 0.25),
    2.5,
  )

/** Flori conducting, seen from behind, down to the waist (y 460). 0,0 is the
    middle of the neck; the hands reach out to x ±330. */
export function floriConducting(p: Paper, { tone = asIs, tilt = 0 } = {}) {
  const cloth = tone(HOODIE)
  const skin = tone(colors.skin)
  const torso = cut(
    '-104,28! -50,4 50,-6 108,18! 134,62 136,150 124,290 120,460! -120,460! -124,290 -136,150 -134,70',
  )
  const sleeve = cut(
    '88,20! 150,44 200,66 238,56! 262,10 284,-62! 344,-44! 336,40 304,128 262,164 200,160 120,176! 96,100',
  )
  const arm =
    p.sheet(sleeve, [lighter(cloth, 0.05), darker(cloth, 0.06)], 2) +
    p.inside(
      sleeve,
      p.shade(
        cut('100,190! 200,176 270,178 330,90 360,-40! 400,200! 100,240!'),
        0.22,
        14,
      ),
    ) +
    p.stroke(
      line('238,56 226,76 208,88') + line('262,92 246,104 232,108'),
      darker(cloth, 0.35),
      3.5,
      { opacity: 0.55 },
    )
  const cuff =
    p.sheet(
      cut('278,-60! 314,-56 350,-42! 354,-74! 320,-88 286,-92!'),
      darker(cloth, 0.16),
      1,
    ) +
    p.stroke(
      'M296,-84L291,-64M308,-83L303,-60M320,-81L316,-57M332,-77L328,-53M343,-73L339,-49',
      darker(cloth, 0.4),
      2.5,
      { opacity: 0.6 },
    )
  const watch =
    p.stroke('M306,-103Q328,-100 350,-87', '#333136', 13) +
    place(
      p.sheet(box(-15, -12, 30, 24, 7), '#3f3d42', 1) +
        p.sheet(box(-11, -8, 22, 16, 4), '#222025', 0),
      { x: 324, y: -98, rotate: 16 },
    )
  const baton =
    p.stroke('M4,-20L-66,-236', '#fff4dc', 6, { lift: 1 }) +
    p.stroke('M8,-8L-14,-76', colors.wood, 13, { lift: 1 })
  return (
    place(openHand(p, skin), { x: -322, y: -94, rotate: -14, scale: 1.12 }) +
    place(fistWithStick(p, skin, baton), {
      x: 326,
      y: -92,
      rotate: 12,
      scale: 1.12,
    }) +
    watch +
    place(arm + cuff, { x: 0, y: 0, flip: true }) +
    arm +
    cuff +
    p.sheet(torso, [lighter(cloth, 0.05), darker(cloth, 0.08)], 2) +
    p.inside(
      torso,
      p.shade(
        cut('-160,90! -118,200 -108,480! -180,480!') +
          cut('160,90! 118,200 108,480! 180,480!'),
        0.2,
        16,
      ),
    ) +
    floriFromBehind(p, { tone, tilt })
  )
}

/** Flori asleep, seen from the front. 0,0 is the chin; about 190 tall. */
export function floriAsleep(p: Paper, { tone = asIs } = {}) {
  const skin = tone(colors.skin)
  const face = cut(
    '-64,-60! -72,-108 -58,-160 0,-186 58,-160 72,-108 64,-60! 50,-18 0,2 -50,-18',
  )
  const ear = (side: number) =>
    p.sheet(
      cut(
        `${side * 64},-104! ${side * 84},-112 ${side * 90},-90 ${side * 80},-68 ${side * 64},-66!`,
      ),
      darker(skin, 0.08),
      1,
    )
  return (
    ear(-1) +
    ear(1) +
    p.sheet(face, [lighter(skin, 0.12), skin], 2) +
    p.inside(
      face,
      p.sheet(
        cut(
          '-80,-92! -62,-90 -52,-62 -34,-50 0,-56 34,-50 52,-62 62,-90 80,-92! 80,20! -80,20!',
        ),
        ['#6a4f45', '#40332f', '#352b2a'],
        0,
      ),
    ) +
    // nose, sleeping eyes, brows, a content mouth
    p.sheet(
      cut('-13,-66 -9,-92 0,-98 9,-92 13,-66 0,-59'),
      darker(skin, 0.07),
      0,
    ) +
    p.stroke(
      line('-46,-94 -32,-85 -18,-93') + line('18,-93 32,-85 46,-94'),
      '#3a2a2c',
      5,
    ) +
    p.stroke(
      line('-48,-117 -34,-124 -18,-118') + line('18,-118 34,-124 48,-117'),
      '#4d403d',
      7,
    ) +
    p.stroke(line('-15,-36 0,-29 15,-36'), darker(skin, 0.15), 5)
  )
}

/** Flori's glasses, folded away for the night. Centred on 0,0. */
export const glasses = (p: Paper) =>
  p.stroke(
    `${box(-46, -14, 38, 28, 10)}${box(8, -14, 38, 28, 10)}M-8,-4Q0,-10 8,-4M-46,-6L-54,-22L20,-24M46,-6L54,-22`,
    '#29272a',
    6,
    { lift: 1 },
  )
