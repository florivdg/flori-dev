/**
 * The paper itself: cut-out sheets that throw a shadow, light, grain and
 * lettering. Every function returns SVG markup as a string.
 */
import { cut } from './path'

export const WIDTH = 2400
export const HEIGHT = 1600

/** The colours of the site and of its other paper pictures. */
export const colors = {
  raven: '#17313e',
  slate: '#415e72',
  lavender: '#c5b0cd',
  taupe: '#d2c1b6',
  peach: '#f3e2d4',

  sky: '#a8a2d4',
  night: '#442f54',
  plum: '#5b4268',
  mauve: '#8d6499',
  lilac: '#c08fbe',
  hill: '#d3b1cb',
  sand: '#dbbca9',

  cream: '#fdeed8',
  sun: '#fdd595',
  ochre: '#e0a54e',
  coral: '#d97b5b',
  brick: '#a8432f',
  card: '#e5b896',
  corrugated: '#a5733f',
  wood: '#c4926c',
  blue: '#657d9f',
  teal: '#5f8f92',
  fir: '#53637a',
  leaf: '#7f8c5c',
  skin: '#fab795',
  ink: '#33264a',
} as const

const channels = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** Mix two hex colours; `amount` 0 keeps the first, 1 gives the second. */
export function mix(from: string, to: string, amount: number) {
  const b = channels(to)
  return `#${channels(from)
    .map((c, i) => Math.round(c + (b[i] - c) * amount))
    .map((c) => c.toString(16).padStart(2, '0'))
    .join('')}`
}
/** A paper's shaded side: toward plum, never toward grey or black. */
export const darker = (hex: string, amount = 0.2) => mix(hex, '#3a1f3a', amount)
/** Its lit side: toward warm cream. */
export const lighter = (hex: string, amount = 0.2) =>
  mix(hex, '#fff3e0', amount)

export type Fill = string | string[]
/** How far a sheet floats above the one below it. */
export type Lift = 0 | 1 | 2 | 3

export interface Light {
  /** Shadow colour. Plum by day, near-black purple by night. */
  shadow: string
  strength: number
  /** Colour of the thin lit edge on every sheet. */
  edge: string
  edgeStrength: number
}
export const day: Light = {
  shadow: '#33161a',
  strength: 0.4,
  edge: '#fff7e6',
  edgeStrength: 0.34,
}
export const night: Light = {
  shadow: '#12051a',
  strength: 0.58,
  edge: '#f0c8f0',
  edgeStrength: 0.26,
}

const LIFTS = [
  { x: 1.4, y: 3.2, blur: 3.4 },
  { x: 2.6, y: 6.5, blur: 7 },
  { x: 5, y: 13, blur: 15 },
]

export function createPaper(light: Light) {
  const defs: string[] = []
  let ids = 0
  const define = (kind: string, make: (id: string) => string) => {
    const id = `${kind}${ids++}`
    defs.push(make(id))
    return `url(#${id})`
  }

  /* The region is generous on purpose: a percentage would cut off the shadow
     of thin and flat shapes. */
  const lifts = LIFTS.map(({ x, y, blur }) =>
    define(
      'lift',
      (
        id,
      ) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-3000" y="-3000" width="7000" height="7000" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="${blur}"/><feOffset dx="${x}" dy="${y}" result="soft"/><feFlood flood-color="${light.shadow}" flood-opacity="${light.strength}"/><feComposite in2="soft" operator="in" result="shadow"/>
<feGaussianBlur in="SourceAlpha" stdDeviation="1.5"/><feOffset dx=".6" dy="1.4" result="near"/><feFlood flood-color="${light.shadow}" flood-opacity="${light.strength}"/><feComposite in2="near" operator="in" result="contact"/>
<feOffset in="SourceAlpha" dx="1.2" dy="1.8" result="inner"/><feComposite in="SourceAlpha" in2="inner" operator="out" result="rim"/><feFlood flood-color="${light.edge}" flood-opacity="${light.edgeStrength}"/><feComposite in2="rim" operator="in" result="edge"/>
<feMerge><feMergeNode in="shadow"/><feMergeNode in="contact"/><feMergeNode in="SourceGraphic"/><feMergeNode in="edge"/></feMerge></filter>`,
    ),
  )
  const blurs = new Map<number, string>()
  const blur = (amount: number) => {
    if (!blurs.has(amount))
      blurs.set(
        amount,
        define(
          'blur',
          (id) =>
            `<filter id="${id}" filterUnits="userSpaceOnUse" x="-3000" y="-3000" width="7000" height="7000"><feGaussianBlur stdDeviation="${amount}"/></filter>`,
        ),
      )
    return blurs.get(amount)!
  }

  /** A colour, or a gradient: top to bottom, or turned by `angle` degrees. */
  function paint(fill: Fill, angle = 0) {
    if (typeof fill === 'string') return fill
    const stops = fill
      .map(
        (color, i) =>
          `<stop offset="${i / (fill.length - 1)}" stop-color="${color}"/>`,
      )
      .join('')
    return define(
      'fill',
      (id) =>
        `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1" gradientTransform="rotate(${angle} .5 .5)">${stops}</linearGradient>`,
    )
  }

  /** Several shapes cut from one sheet: they share a single shadow. */
  const group = (content: string, lift: Lift = 2) =>
    lift ? `<g filter="${lifts[lift - 1]}">${content}</g>` : `<g>${content}</g>`

  /** One cut-out sheet of paper. */
  const sheet = (d: string, fill: Fill, lift: Lift = 2) =>
    `<path d="${d}" fill="${paint(fill)}"${lift ? ` filter="${lifts[lift - 1]}"` : ''}/>`

  /** A drawn line: a crease, a cable, a pen stroke. */
  const stroke = (
    d: string,
    color: string,
    width: number,
    { opacity = 1, dash = '', lift = 0 as Lift } = {},
  ) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${opacity}"${dash ? ` stroke-dasharray="${dash}"` : ''}${lift ? ` filter="${lifts[lift - 1]}"` : ''}/>`

  /** Content that only shows inside a shape. */
  const inside = (d: string, content: string) =>
    `<g clip-path="${define('clip', (id) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`)}">${content}</g>`

  /** A soft dark area, for the shaded side of a shape. Use it `inside` one. */
  const shade = (
    d: string,
    amount = 0.2,
    softness = 14,
    color = light.shadow,
  ) =>
    `<path d="${d}" fill="${color}" fill-opacity="${amount}" filter="${blur(softness)}"/>`

  /** Light around a lamp or the moon. */
  const glow = (x: number, y: number, r: number, color: string, amount = 0.6) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${define(
      'glow',
      (id) =>
        `<radialGradient id="${id}">${[
          [0, 1],
          [0.25, 0.6],
          [0.5, 0.26],
          [0.75, 0.07],
          [1, 0],
        ]
          .map(
            ([at, part]) =>
              `<stop offset="${at}" stop-color="${color}" stop-opacity="${amount * part}"/>`,
          )
          .join('')}</radialGradient>`,
    )}"/>`

  /** The blurred patch under something that stands on the ground. */
  const ground = (x: number, y: number, rx: number, ry = rx * 0.13) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${light.shadow}" fill-opacity="${light.strength}" filter="${blur(Math.max(4, ry * 0.6))}"/>`

  /** Lettering in the display font, centred on x, standing on y. */
  const text = (
    words: string,
    x: number,
    y: number,
    size: number,
    color: string = colors.ink,
    { spacing = 0, anchor = 'middle' } = {},
  ) =>
    `<text x="${x}" y="${y}" font-family="Space Grotesk" font-weight="700" font-size="${size}" letter-spacing="${spacing}" text-anchor="${anchor}" fill="${color}">${words}</text>`

  /** Fibres over the whole picture, a little coarser than in the site's SVGs
      because covers are shown smaller. */
  function grain() {
    const fibre = define(
      'fibre',
      (
        id,
      ) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="512" height="512" color-interpolation-filters="sRGB"><feTurbulence type="turbulence" baseFrequency=".12 .17" numOctaves="2" seed="4" stitchTiles="stitch" result="n"/><feOffset in="n" dx="1.2" dy="2.3" result="m"/><feComposite in="n" in2="m" operator="arithmetic" k2="2.6" k3="-2.6" k4=".5" result="d"/>
<feColorMatrix in="d" values="0 0 0 0 1 0 0 0 0 .97 0 0 0 0 .92 0 0 0 .05 -.025" result="lit"/><feColorMatrix in="d" values="0 0 0 0 .16 0 0 0 0 .06 0 0 0 0 .08 0 0 0 -.05 .025"/><feMerge><feMergeNode/><feMergeNode in="lit"/></feMerge></filter>`,
    )
    const fibres = define(
      'fibres',
      (id) =>
        `<pattern id="${id}" width="512" height="512" patternUnits="userSpaceOnUse" patternTransform="rotate(-20) scale(1.35)"><rect width="512" height="512" filter="${fibre}"/></pattern>`,
    )
    return `<path d="M0,0H${WIDTH}V${HEIGHT}H0z" fill="${fibres}"/>`
  }

  /** The finished SVG. The grain goes over everything, last. */
  function picture(...layers: string[]) {
    const body = [...layers, grain()].join('\n')
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="none"><defs>${defs.join('\n')}</defs>\n${body}\n</svg>`
  }

  return {
    light,
    paint,
    group,
    sheet,
    stroke,
    inside,
    shade,
    glow,
    ground,
    text,
    picture,
  }
}

export type Paper = ReturnType<typeof createPaper>

interface Placement {
  x: number
  y: number
  scale?: number
  rotate?: number
  /** Mirror it left to right. Never on anything with lettering. */
  flip?: boolean
}
/** Put a part, drawn around 0,0, somewhere in the picture. */
export const place = (
  content: string,
  { x, y, scale = 1, rotate = 0, flip = false }: Placement,
) =>
  `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${flip ? -scale : scale} ${scale})">${content}</g>`

/** Shorthand most scenes want: a cut-out sheet from points. */
export const cutout = (
  paper: Paper,
  shape: string,
  fill: Fill,
  lift: Lift = 2,
) => paper.sheet(cut(shape), fill, lift)
