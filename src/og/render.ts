import { basename } from 'node:path'
import { experimental_getFontFileURL, fontData } from 'astro:assets'
import type { CssVariable } from 'astro:assets'
import satori from 'satori'
import type { SatoriOptions } from 'satori'
import sharp from 'sharp'
import { focus } from './cards'
import type { Card } from './cards'

/** The size social networks expect. */
export const WIDTH = 1200
export const HEIGHT = 630

/** Two tiles side by side, as at the top of an article. */
const MARGIN = 24
const GAP = 20
const RADIUS = 44
const TILE_HEIGHT = HEIGHT - 2 * MARGIN
const PANEL = { width: 560, padding: 42 }
const ART = { left: MARGIN + PANEL.width + GAP, width: 572 }
const TEXT_WIDTH = PANEL.width - 2 * PANEL.padding
const TEXT_GAP = 22
/** The wordmark and the space it needs below. */
const WORDMARK_HEIGHT = 84

/** The palette of `src/styles/index.css`. */
const raven = '#17313e'
const lavender = '#c5b0cd'
const peach = '#f3e2d4'
const tones = {
  flip: { ground: raven, ink: peach, accent: lavender },
  lavender: { ground: lavender, ink: raven, accent: '#655680' },
}

type Fonts = SatoriOptions['fonts']
type Element = Parameters<typeof satori>[0]
type Style = Record<string, string | number>
type StickerSpot = { x: number; y: number; size: number; turn: number }

const box = (style: Style, ...children: unknown[]) =>
  ({
    type: 'div',
    props: {
      style: { display: 'flex', boxSizing: 'border-box', ...style },
      children,
    },
  }) as unknown as Element

const text = (content: string, style: Style = {}) =>
  ({
    type: 'div',
    props: { style, children: content },
  }) as unknown as Element

/** Satori reads neither WOFF2 nor variable fonts, so it has its own ones. */
async function loadFonts(requestUrl: URL): Promise<Fonts> {
  const load = (variable: CssVariable, name: string) =>
    fontData[variable].map(async ({ src, weight }) => {
      const url = experimental_getFontFileURL(src[0].url, requestUrl)
      const data = await (await fetch(url)).arrayBuffer()
      return { name, data, weight: Number(weight) } as Fonts[number]
    })

  return Promise.all([
    ...load('--font-og-title', 'Space Grotesk'),
    ...load('--font-og-text', 'Inter'),
  ])
}

/** How large an element gets when only its width or its height is fixed. */
async function measure(
  element: Element,
  frame: { width: number } | { height: number },
  fonts: Fonts,
) {
  const [, width, height] =
    (await satori(element, { ...frame, fonts })).match(
      /width="([\d.]+)" height="([\d.]+)"/,
    ) ?? []
  return { width: Number(width), height: Number(height) }
}

function drawTitle({ title, struck }: Card, fontSize: number) {
  return box(
    {
      flexDirection: 'column',
      fontFamily: 'Space Grotesk',
      fontSize,
      fontWeight: 700,
      lineHeight: 1.02,
      letterSpacing: '-0.04em',
      textWrap: 'balance',
    },
    struck && text(struck, { fontWeight: 300, textDecoration: 'line-through' }),
    text(title),
  )
}

const drawText = ({ text: content }: Card) =>
  text(content, {
    fontFamily: 'Inter',
    fontSize: 28,
    lineHeight: 1.35,
    opacity: 0.85,
    textWrap: 'balance',
  })

/** The largest size at which the title fits without breaking a word. */
async function fitTitle(card: Card, fonts: Fonts): Promise<number> {
  const below = await measure(drawText(card), { width: TEXT_WIDTH }, fonts)
  const room =
    TILE_HEIGHT - 2 * PANEL.padding - WORDMARK_HEIGHT - TEXT_GAP - below.height
  const words = await Promise.all(
    card.title
      .split(' ')
      .map((word) =>
        measure(
          drawTitle({ ...card, title: word }, 100),
          { height: 300 },
          fonts,
        ),
      ),
  )
  const widest = Math.max(...words.map(({ width }) => width))
  const largest = Math.min(104, Math.floor((TEXT_WIDTH / widest) * 100))

  for (let size = largest; size >= 36; size -= 2) {
    const { height } = await measure(
      drawTitle(card, size),
      { width: TEXT_WIDTH },
      fonts,
    )
    if (height <= room) return size
  }
  throw new Error(`The title "${card.title}" is too long for a share image`)
}

async function drawPanel(card: Card, fonts: Fonts): Promise<Buffer> {
  const { ground, ink, accent } = tones[card.tone]
  const wordmark = box(
    { alignItems: 'baseline', fontFamily: 'Space Grotesk', fontSize: 38 },
    text('flori', { fontWeight: 700, letterSpacing: '-0.02em' }),
    box({
      width: 9,
      height: 9,
      margin: '0 2px',
      borderRadius: 9,
      background: accent,
    }),
    text('dev', { color: accent, fontWeight: 300, letterSpacing: '-0.02em' }),
  )
  const panel = box(
    {
      flexDirection: 'column',
      justifyContent: 'space-between',
      width: PANEL.width,
      height: TILE_HEIGHT,
      padding: PANEL.padding,
      borderRadius: RADIUS,
      background: ground,
      color: ink,
    },
    wordmark,
    box(
      { flexDirection: 'column', gap: TEXT_GAP },
      drawTitle(card, await fitTitle(card, fonts)),
      drawText(card),
    ),
  )
  const svg = await satori(
    box(
      { width: '100%', height: '100%', padding: MARGIN, background: peach },
      panel,
    ),
    { width: WIDTH, height: HEIGHT, fonts },
  )
  return Buffer.from(svg)
}

/** A picture as a tile with round corners. */
async function drawPicture(file: string, width: number, height: number) {
  const mask = `<svg width="${width}" height="${height}"><rect width="100%" height="100%" rx="${RADIUS}"/></svg>`
  return sharp(file)
    .resize(width, height, { position: focus[basename(file)] ?? 'centre' })
    .composite([{ input: Buffer.from(mask), blend: 'dest-in' }])
    .png()
    .toBuffer()
}

/** Where the stickers lie, by how many there are. */
const stickerSpots: Record<number, StickerSpot[]> = {
  1: [{ x: 286, y: 291, size: 270, turn: 6 }],
  3: [
    { x: 135, y: 270, size: 200, turn: -9 },
    { x: 287, y: 322, size: 200, turn: 5 },
    { x: 436, y: 262, size: 200, turn: 12 },
  ],
  4: [
    { x: 135, y: 396, size: 190, turn: -9 },
    { x: 283, y: 440, size: 190, turn: 5 },
    { x: 432, y: 388, size: 190, turn: 12 },
    { x: 290, y: 172, size: 230, turn: -6 },
  ],
}

/** Stickers on a dusky tile, as in the hero of the home page. */
async function drawStickers(files: string[]) {
  const spots = stickerSpots[files.length]
  const stickers = await Promise.all(
    files.map(async (file, i) => {
      const { x, y, size, turn } = spots[i]
      const icon = await sharp(file, { density: 600 })
        .resize(360, 360, { fit: 'inside' })
        .png()
        .toBuffer()
      const inner = size * 0.6
      return `<g transform="translate(${x} ${y}) rotate(${turn})">
        <rect x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" rx="${size * 0.3}" fill="#fff6e8" filter="url(#shadow)"/>
        <image x="${-inner / 2}" y="${-inner / 2}" width="${inner}" height="${inner}" href="data:image/png;base64,${icon.toString('base64')}"/>
      </g>`
    }),
  )
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ART.width}" height="${TILE_HEIGHT}">
    <defs>
      <linearGradient id="dusk" x1="0" y1="0" x2="1" y2="1"><stop offset=".25" stop-color="#415e72"/><stop offset="1" stop-color="#76648f"/></linearGradient>
      <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#0f232d" flood-opacity=".4"/></filter>
    </defs>
    <rect width="100%" height="100%" rx="${RADIUS}" fill="url(#dusk)"/>
    ${stickers.join('')}
  </svg>`)
}

/** The right half of the card: stickers, one picture or three. */
async function drawArt({ pictures = [], stickers }: Card) {
  if (stickers) {
    return [
      { input: await drawStickers(stickers), left: ART.left, top: MARGIN },
    ]
  }
  const half = { width: (ART.width - GAP) / 2, height: (TILE_HEIGHT - GAP) / 2 }
  const spots =
    pictures.length === 1
      ? [{ x: 0, y: 0, width: ART.width, height: TILE_HEIGHT }]
      : [
          { x: 0, y: 0, width: ART.width, height: half.height },
          { x: 0, y: half.height + GAP, ...half },
          { x: half.width + GAP, y: half.height + GAP, ...half },
        ]
  return Promise.all(
    pictures.map(async (file, i) => {
      const { x, y, width, height } = spots[i]
      return {
        input: await drawPicture(file, width, height),
        left: ART.left + x,
        top: MARGIN + y,
      }
    }),
  )
}

/** Draws a share image and returns it as a JPEG. */
export async function renderCard(card: Card, requestUrl: URL) {
  const fonts = await loadFonts(requestUrl)
  return sharp(await drawPanel(card, fonts))
    .composite(await drawArt(card))
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer()
}
