/** Landscape and small things to furnish a scene with. */
import { box, cut, ellipse, line, poly } from './path'
import {
  type Fill,
  HEIGHT,
  type Paper,
  WIDTH,
  colors,
  darker,
  lighter,
  mix,
  place,
} from './paper'

export const sky = (p: Paper, fill: Fill) =>
  p.sheet(box(0, 0, WIDTH, HEIGHT), fill, 0)

/** A ridge from edge to edge. Give the points of its top line, left to right,
    starting left of 0 and ending right of 2400. */
export const hill = (p: Paper, ridge: string, fill: Fill) => {
  const points = ridge.trim().split(/\s+/)
  const [first, last] = [points[0], points.at(-1)!]
  const down = (point: string) => `${point.split(',')[0]},${HEIGHT + 60}!`
  return p.sheet(
    cut(
      [
        `${first}!`,
        ...points.slice(1, -1),
        `${last}!`,
        down(last),
        down(first),
      ].join(' '),
    ),
    fill,
    2,
  )
}

/** Sun or full moon. */
export const disc = (p: Paper, x: number, y: number, r: number, fill: Fill) =>
  p.sheet(ellipse(x, y, r), fill, 1)

export const stars = (
  p: Paper,
  dots: [x: number, y: number, r: number][],
  sparkles: [x: number, y: number, r: number][] = [],
  fill = '#fbe8d8',
) =>
  p.sheet(
    [
      ...dots.map(([x, y, r]) => ellipse(x, y, r)),
      ...sparkles.map(
        ([x, y, r]) =>
          `M${x},${y - r}Q${x + r * 0.12},${y - r * 0.12} ${x + r},${y}Q${x + r * 0.12},${y + r * 0.12} ${x},${y + r}Q${x - r * 0.12},${y + r * 0.12} ${x - r},${y}Q${x - r * 0.12},${y - r * 0.12} ${x},${y - r}z`,
      ),
    ].join(''),
    fill,
    0,
  )

/** Standing on x,y. */
export function fir(
  p: Paper,
  x: number,
  y: number,
  height: number,
  fill: Fill = colors.fir,
) {
  const half = height * 0.34
  const tiers = [
    [0.36, 0.42, 0.2],
    [0.62, 0.68, 0.4],
    [1, 1, 0],
  ]
  const right: string[] = []
  const left: string[] = []
  for (const [down, out, notch] of tiers) {
    const at = y - height + height * down
    right.push(`${x + half * out},${at}!`)
    left.unshift(`${x - half * out},${at}!`)
    if (notch) {
      right.push(`${x + half * notch},${at - height * 0.03}!`)
      left.unshift(`${x - half * notch},${at - height * 0.03}!`)
    }
  }
  return p.sheet(
    cut([`${x},${y - height}!`, ...right, ...left].join(' ')),
    fill,
    1,
  )
}

/** A tuft of grass, standing on x,y. */
export const tuft = (
  p: Paper,
  x: number,
  y: number,
  scale = 1,
  fill: Fill = colors.leaf,
) =>
  place(
    p.sheet(
      [
        '-6,0! -20,-22 -46,-40! -26,-34 -4,-14 2,0!',
        '-4,0! -12,-36 -24,-68! -4,-44 4,-20 6,0!',
        '0,0! 2,-40 14,-84! 16,-46 14,-20 10,0!',
        '4,0! 16,-30 40,-56! 26,-26 18,-10 12,0!',
        '6,0! 24,-16 54,-26! 32,-10 22,-4 14,0!',
      ]
        .map(cut)
        .join(''),
      fill,
      1,
    ),
    { x, y, scale },
  )

export const stone = (
  p: Paper,
  x: number,
  y: number,
  scale = 1,
  color: string = '#8f7392',
) =>
  place(
    p.ground(0, 0, 74) +
      p.sheet(
        cut('-70,2! -66,-30 -34,-56 6,-58 48,-40 70,-14 72,2!'),
        [lighter(color, 0.15), color],
        1,
      ) +
      p.stroke(line('-30,-40 -8,-46 14,-44'), lighter(color, 0.4), 3, {
        opacity: 0.5,
      }),
    { x, y, scale },
  )

/** A small flag on a pole, standing on x,y. */
export const flag = (
  p: Paper,
  x: number,
  y: number,
  height: number,
  fill: Fill,
  { pole = colors.cream as string, flip = false } = {},
) => {
  const h = height * 0.42
  return place(
    p.stroke(`M0,0V${-height}`, pole, Math.max(3, height * 0.05), { lift: 1 }) +
      p.sheet(
        cut(
          `0,${-height}! ${h * 0.6},${-height + h * 0.1} ${h * 1.35},${-height + h * 0.45}! ${h * 0.6},${-height + h * 0.72} 0,${-height + h}!`,
        ),
        fill,
        1,
      ),
    { x, y, flip },
  )
}

/** A closed cardboard parcel in three-quarter view, standing on x,y. */
export function parcel(
  p: Paper,
  x: number,
  y: number,
  size: number,
  { rotate = 0, color = colors.card as string, lift = 2 as 1 | 2 | 3 } = {},
) {
  const s = size
  const d = s * 0.26
  return place(
    p.group(
      p.sheet(
        poly(`0,0 0,${-s * 0.8} ${d},${-s * 0.98} ${d},${-s * 0.18}`),
        darker(color, 0.26),
        0,
      ) +
        p.sheet(
          poly(
            `${-s},${-s * 0.8} ${-s + d},${-s * 0.98} ${d},${-s * 0.98} 0,${-s * 0.8}`,
          ),
          lighter(color, 0.4),
          0,
        ) +
        p.sheet(
          box(-s, -s * 0.8, s, s * 0.8),
          [lighter(color, 0.08), darker(color, 0.06)],
          0,
        ) +
        p.sheet(
          box(-s * 0.6, -s * 0.8, s * 0.2, s * 0.3),
          lighter(color, 0.5),
          0,
        ) +
        p.sheet(
          poly(
            `${-s * 0.6},${-s * 0.8} ${-s * 0.6 + d},${-s * 0.98} ${-s * 0.4 + d},${-s * 0.98} ${-s * 0.4},${-s * 0.8}`,
          ),
          lighter(color, 0.62),
          0,
        ) +
        p.stroke(`M${-s},${-s * 0.8}H0V0`, lighter(color, 0.55), 2.5, {
          opacity: 0.8,
        }),
      lift,
    ),
    { x: x + size / 2, y, rotate },
  )
}

/** A magnifying glass; the lens is centred on 0,0, the handle points down. */
export const magnifier = (p: Paper, r = 40, frame: string = colors.ochre) =>
  p.sheet(
    box(-r * 0.17, r * 1.05, r * 0.34, r * 1.35, r * 0.15),
    [colors.wood, darker(colors.wood, 0.25)],
    1,
  ) +
  `<path d="${ellipse(0, 0, r * 0.92)}" fill="#fffaf0" fill-opacity=".3"/>` +
  p.stroke(
    `M${-r * 0.5},${-r * 0.2}A${r * 0.55},${r * 0.55} 0 0 1 ${-r * 0.05},${-r * 0.56}`,
    '#fffaf0',
    r * 0.1,
    { opacity: 0.8 },
  ) +
  p.stroke(ellipse(0, 0, r), frame, r * 0.2, { lift: 1 })

/** A sheet with coloured lines of "code", centred on 0,0. */
export function codeSheet(
  p: Paper,
  w: number,
  h: number,
  { rows = 5, seed = 1, paper = colors.cream as string } = {},
) {
  const inks = [
    colors.blue,
    colors.coral,
    colors.mauve,
    colors.leaf,
    colors.ochre,
  ]
  const lines: string[] = []
  const step = (h * 0.76) / rows
  for (let row = 0; row < rows; row++) {
    let x = -w * 0.38 + ((row * 7 + seed * 3) % 3) * w * 0.08
    const y = -h * 0.36 + step * (row + 0.5)
    for (let word = 0; word < 2; word++) {
      const length = w * (0.14 + 0.075 * ((row * 5 + word * 3 + seed) % 4))
      if (x + length > w * 0.4) break
      lines.push(
        p.stroke(
          `M${x},${y}h${length}`,
          inks[(row * 2 + word + seed) % inks.length],
          step * 0.34,
        ),
      )
      x += length + step * 0.75
    }
  }
  return (
    p.sheet(
      box(-w / 2, -h / 2, w, h, w * 0.05),
      [lighter(paper, 0.4), paper],
      2,
    ) + lines.join('')
  )
}

/** A music stand holding a sheet of code, standing on 0,0, about 250 tall. */
export const musicStand = (
  p: Paper,
  seed = 1,
  { width = 170, height = 115 } = {},
) =>
  p.stroke('M0,-150V-14M0,-20L-36,0M0,-20L36,0', '#4a3658', 9, { lift: 1 }) +
  place(codeSheet(p, width, height, { rows: 4, seed }), {
    x: 0,
    y: -168,
    rotate: (seed % 3) - 1,
  }) +
  p.sheet(
    box(-width * 0.42, -168 + height * 0.46, width * 0.84, 13, 5),
    ['#6a4f7a', '#4a3658'],
    1,
  )

/** Three short lines that say "crack!" or "ding!", pointing up from 0,0. */
export const spark = (p: Paper, color: string = colors.coral, size = 40) =>
  [-38, 0, 38]
    .map((angle) =>
      place(
        p.stroke(`M0,${-size * 0.35}V${-size}`, color, size * 0.17, {
          lift: 1,
        }),
        { x: 0, y: 0, rotate: angle },
      ),
    )
    .join('')

/** A paper lantern that glows, standing on x,y. */
export const lantern = (p: Paper, x: number, y: number, scale = 1) =>
  place(
    p.glow(0, -60, 260, '#ffc870', 0.55) +
      p.ground(0, 0, 52) +
      p.stroke('M-26,-112C-26,-160 26,-160 26,-112', colors.ink, 6, {
        lift: 1,
      }) +
      p.sheet(box(-32, -104, 64, 92, 10), ['#fffbe0', '#fdd77a'], 1) +
      p.sheet(
        cut('0,-88! 16,-60 12,-36 0,-28 -12,-36 -16,-58'),
        ['#fdb35a', '#ef8a4a'],
        0,
      ) +
      p.stroke('M-32,-100V-14M32,-100V-14', colors.ink, 6) +
      p.sheet(
        poly('-42,-100 -26,-122 26,-122 42,-100') + box(-42, -18, 84, 20, 5),
        mix(colors.ink, colors.mauve, 0.25),
        1,
      ),
    { x, y, scale },
  )
