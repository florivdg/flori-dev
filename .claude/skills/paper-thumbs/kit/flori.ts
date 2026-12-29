/** Flori: from behind, asleep and conducting. */
import { box, cut, ellipse, line } from './path'
import { type Paper, colors, darker, lighter, mix, place } from './paper'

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

// ---- conducting, seen from the front
const cloth = colors.lilac
const skin = colors.skin
const frame = '#29272e'

/**
 * Flori's head in three-quarter view, looking right. 0,0 is just under the
 * chin; about 260 tall. The little lens on the far side wraps past the cheek.
 */
export function floriPortrait(p: Paper) {
  const { sheet, stroke } = p
  const head = cut(
    '-98,-116 -100,-161 -90,-199 -65,-232 -31,-252 10,-260 56,-251 90,-229 110,-199 119,-161 118,-123 121,-95 117,-55 105,-26 73,-4 33,3 -14,-1 -54,-20 -83,-53',
  )
  const beard = cut(
    '-92,-115! -76,-109 -69,-95 -57,-76 -32,-65 -4,-65 25,-74 49,-78 70,-74 93,-70 109,-79 117,-101 127,-103! 145,15! -75,24! -98,-71!',
  )
  const ear = cut(
    '-85,-131 -102,-143 -119,-139 -125,-125 -121,-102 -110,-84 -96,-77 -83,-86',
  )
  const near =
    'M-48,-142 Q-49,-150 -38,-151 C-13,-154 16,-151 32,-145 Q42,-142 40,-131 L35,-110 Q32,-92 14,-91 Q-8,-89 -23,-94 Q-37,-97 -41,-111Z'
  const far =
    'M64,-139 Q66,-146 77,-147 Q100,-151 119,-147 Q128,-146 126,-137 L122,-113 Q119,-95 106,-93 Q93,-91 82,-94 Q71,-96 68,-111 L64,-130Z'
  const eyes =
    sheet(ellipse(11, -123, 9, 11) + ellipse(105, -122, 7.5, 10.5), frame, 0) +
    stroke(
      line('-33,-174 -7,-183 16,-177') + line('74,-169 92,-173 108,-166'),
      '#4c3936',
      8,
    )
  const glasses = p.group(
    stroke(
      'M-108,-123Q-105,-145 -91,-144L-45,-142M39,-137Q52,-145 65,-137',
      frame,
      9,
    ) +
      stroke(near + far, frame, 7) +
      stroke(
        'M-54,-147 Q-12,-158 34,-144 M74,-146 Q100,-152 127,-146',
        frame,
        8,
      ),
    1,
  )
  return p.group(
    sheet(head, [lighter(skin, 0.18), skin, darker(skin, 0.05)], 0) +
      p.inside(
        head,
        sheet(
          ellipse(-25, -82, 15, 5) + ellipse(100, -82, 10, 5),
          '#f39c80',
          0,
        ) + sheet(beard, ['#675048', '#473733', '#342b2d'], 0),
      ) +
      stroke('M24,-53Q50,-35 77,-57', lighter(skin, 0.14), 6) +
      eyes +
      sheet(
        cut('42,-107! 54,-115 64,-107 75,-93 70,-84 53,-82 40,-87'),
        darker(skin, 0.08),
        1,
      ) +
      glasses +
      sheet(ear, lighter(skin, 0.06), 1) +
      stroke(
        line('-113,-117 -110,-130 -101,-131 -94,-121 -94,-103'),
        darker(skin, 0.26),
        3,
        { opacity: 0.7 },
      ),
    2,
  )
}

function sneakersAndJeans(p: Paper) {
  const { sheet, stroke } = p
  const denim = mix(colors.raven, colors.slate, 0.52)
  const sneaker = p.group(
    sheet(
      cut(
        '-43,1! -46,-24 -42,-51! 30,-54! 45,-41 65,-30 94,-23 108,-13 112,0!',
      ),
      [lighter(colors.ochre, 0.08), darker(colors.ochre, 0.18)],
      0,
    ) +
      stroke('M33,-34L47,-41M47,-25L62,-33', colors.cream, 4) +
      sheet(box(-47, -9, 162, 16, 7), [colors.cream, colors.sand], 1),
    1,
  )
  return (
    p.ground(-10, 641, 188, 12) +
    p.ground(122, 631, 97, 9) +
    place(sneaker, { x: 103, y: 630 }) +
    p.ground(-105, 650, 85, 10) +
    place(sneaker, { x: -91, y: 646, scale: 0.94, flip: true }) +
    sheet(
      cut(
        '-55,286! 96,278! 108,362 125,454 143,591! 60,598! 35,507 13,427 -19,364!',
      ),
      [darker(denim, 0.12), denim, darker(denim, 0.2)],
      2,
    ) +
    stroke('M59,578L140,572', lighter(denim, 0.28), 3, { opacity: 0.7 }) +
    sheet(
      cut(
        '-130,292! 21,292! -12,380! -31,489 -55,614! -134,607! -137,478 -134,380',
      ),
      [denim, lighter(denim, 0.06), darker(denim, 0.1)],
      2,
    ) +
    stroke('M-133,588L-53,595', lighter(denim, 0.3), 3, { opacity: 0.7 }) +
    stroke(
      'M-125,470Q-95,486 -82,480 M77,461Q96,460 109,449',
      darker(denim, 0.46),
      3,
      { opacity: 0.5 },
    )
  )
}

/** The two folds meet under the beard. Eyelets and cord ends sit on top. */
function hoodie(p: Paper) {
  const { sheet, stroke } = p
  const torso = cut(
    '-132,291! -141,261 -138,201 -145,129 -144,64 -119,19 -62,-6 26,-9 93,12 119,62 120,125 111,212 114,263 104,293! -15,310',
  )
  const hem = cut('-131,278! -15,292 103,278! 100,318! -18,334 -132,316!')
  const cord = (x: number, y: number, d: string) =>
    sheet(ellipse(x, y, 7), darker(cloth, 0.52), 1) +
    stroke(d, colors.cream, 5, { lift: 1 })
  return (
    sheet(hem, darker(cloth, 0.24), 1) +
    p.inside(
      hem,
      stroke(
        Array.from({ length: 19 }, (_, i) => `M${-123 + i * 12},281v58`).join(
          '',
        ),
        darker(cloth, 0.5),
        2,
        { opacity: 0.29 },
      ),
    ) +
    sheet(torso, [lighter(cloth, 0.12), cloth, darker(cloth, 0.07)], 2) +
    p.inside(
      torso,
      p.shade('M-155,74L-91,94Q-125,230 -132,336H-200Z', 0.28, 19),
    ) +
    sheet(
      cut(
        '-93,266! -89,231! -63,215 -42,184! 56,179! 72,205 96,220! 95,254! 10,267',
      ),
      [lighter(cloth, 0.04), darker(cloth, 0.1)],
      1,
    ) +
    stroke(
      'M-83,237Q-53,222 -36,192M53,188Q67,213 87,224',
      darker(cloth, 0.28),
      3,
      { opacity: 0.65 },
    ) +
    upbeat(p) +
    sheet(
      cut(
        '-127,31 -130,-4 -116,-31 -82,-47 -4,-50 79,-42 108,-22 114,8 81,43 9,63 -66,55',
      ),
      [darker(cloth, 0.33), darker(cloth, 0.53)],
      2,
    ) +
    sheet(
      cut('-59,-78! 3,-82 75,-65 76,-1 35,41! -30,22'),
      darker(skin, 0.18),
      0,
    ) +
    sheet(
      cut('83,-37! 108,-25 116,-1 104,26 71,48 26,51! -1,38! 49,18 78,-6'),
      [cloth, darker(cloth, 0.21)],
      1,
    ) +
    sheet(
      cut(
        '-116,-30! -94,-6 -42,4 9,22 51,53! 12,57 -30,46 -91,38 -125,16 -131,-10',
      ),
      [lighter(cloth, 0.23), darker(cloth, 0.09)],
      2,
    ) +
    cord(-21, 32, 'M-21,32C-30,68 -8,97 -19,139') +
    cord(71, 29, 'M71,29C68,61 82,93 79,121') +
    stroke('M-19,137L-21,145M79,119L78,127', colors.ochre, 6, { lift: 1 })
  )
}

/** Right palm behind the handle, four fingers curled around it, thumb across
 * the top two. The baton and the wrist turn as a unit about the cuff. */
function upbeat(p: Paper) {
  const { sheet, stroke } = p
  const palm = cut(
    '-25,12! -29,-9 -41,-36 -42,-56 -34,-78 -13,-88 13,-87 35,-70 34,-35 22,2 23,13!',
  )
  const grip =
    sheet(palm, [lighter(skin, 0.13), darker(skin, 0.08)], 1) +
    p.group(
      sheet(
        'M-12,-75L-9,-320Q-6,-325 -3,-320L1,-75Z',
        [colors.ink, colors.plum],
        0,
      ) +
        sheet(
          box(-16, -105, 21, 99, 10),
          [colors.wood, darker(colors.wood, 0.36)],
          0,
        ) +
        sheet(box(-16, -104, 21, 10, 4), colors.sun, 0),
      1,
    ) +
    sheet(
      cut(
        '-8,-83 3,-91 23,-90 35,-83 39,-73 38,-63! 42,-55 40,-43! 40,-34 34,-25! 31,-15 16,-11 3,-13 -1,-18 3,-26! -4,-32 -3,-43! -9,-49 -7,-63! -12,-71',
      ),
      [lighter(skin, 0.18), skin],
      1,
    ) +
    stroke(
      'M-8,-63Q10,-70 32,-64 M-3,-43Q14,-49 33,-44 M3,-26Q14,-29 28,-26',
      darker(skin, 0.29),
      2.6,
      { opacity: 0.78 },
    ) +
    sheet(
      cut(
        '-42,-44! -41,-64 -33,-78 -24,-83 6,-82 14,-78 14,-69 7,-64 -12,-60! -18,-43 -29,-33',
      ),
      [lighter(skin, 0.16), skin],
      1,
    )
  const sleeve = cut(
    '-107,5 -146,24 -187,59! -204,22 -226,-28! -294,-3! -280,64 -250,138 -226,159 -198,163 -144,141 -94,110 -81,72',
  )
  return (
    sheet(sleeve, [lighter(cloth, 0.14), cloth, darker(cloth, 0.08)], 2) +
    stroke(
      line('-187,59 -179,74 -176,87') + line('-208,91 -195,104 -182,109'),
      darker(cloth, 0.35),
      3,
      { opacity: 0.6 },
    ) +
    place(place(grip, { x: 0, y: 0, rotate: 6 }) + cuff(p), {
      x: -270,
      y: -34,
      rotate: -24,
    })
  )
}

function cuff(p: Paper) {
  return (
    p.sheet(
      cut('-38,5! 0,2 38,5! 39,34! 0,31 -39,34!'),
      [darker(cloth, 0.09), darker(cloth, 0.22)],
      1,
    ) +
    p.stroke(
      'M-29,10v18M-19,9v18M-9,8v18M1,8v18M11,8v18M21,9v18M31,10v18',
      darker(cloth, 0.42),
      2,
      { opacity: 0.53 },
    )
  )
}

/** Left hand, seen across the back of the watch, cuing the reviewer. */
function cue(p: Paper) {
  const { sheet, stroke } = p
  const hand = cut(
    '-42,-24! 6,-24 26,-33 46,-51 56,-52 61,-47 60,-39 44,-20! 65,-23 89,-37 99,-37 103,-31 100,-24 80,-9! 112,-20 119,-16 119,-9 113,-4 89,8! 107,5 114,9 112,17 99,23 82,28! 93,30 95,35 90,41 76,43 55,42 32,36 9,24 -42,24!',
  )
  const watch =
    sheet(box(-26, -9, 52, 18, 4), '#393339', 0) +
    sheet(box(-16, -14, 32, 28, 8), '#514652', 1) +
    sheet(box(-12, -10, 24, 20, 5), '#292536', 0) +
    stroke('M-7,0H0L3,-7', colors.sun, 2)
  return (
    sheet(
      cut(
        '72,12 123,29 155,81 175,130! 197,123 228,109! 251,171! 198,199 157,210 119,194 95,150 68,102',
      ),
      [cloth, darker(cloth, 0.19)],
      2,
    ) +
    stroke(
      line('175,130 159,135 146,147') + line('175,158 159,164 144,162'),
      darker(cloth, 0.4),
      3,
      { opacity: 0.55 },
    ) +
    place(
      sheet(hand, [lighter(skin, 0.13), skin], 1) +
        stroke(
          'M80,-9Q68,-3 59,-3M89,8Q73,15 60,14M82,28Q73,31 57,28M43,-20Q37,-14 29,-13',
          darker(skin, 0.3),
          2.5,
          { opacity: 0.7 },
        ) +
        place(watch, { x: -13, y: 0, rotate: 90 }) +
        place(cuff(p), { x: -26, y: 0, rotate: 90 }),
      { x: 276, y: 129, rotate: -18 },
    )
  )
}

/**
 * Flori conducting, full length: baton up on the left, a cueing hand with the
 * watch on the right. 0,0 is just under the chin, the soles are at y 655; the
 * baton reaches up to about y -330 and the figure out to x ±400.
 */
export function floriConducting(p: Paper) {
  return (
    sneakersAndJeans(p) +
    cue(p) +
    hoodie(p) +
    place(floriPortrait(p), { x: 20, y: -4, rotate: -7 })
  )
}
