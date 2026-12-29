/**
 * Draws a scene and saves it as a cover.
 *
 *   bun .claude/skills/paper-thumbs/render.ts <slug>          preview only
 *   bun .claude/skills/paper-thumbs/render.ts <slug> --save   also write the JPEG
 *
 * Previews land in the git-ignored `.paper-thumbs/`:
 *   <slug>.png        the full picture
 *   <slug>-crops.png  how the site crops it, with the text bar drawn in
 */
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import { HEIGHT, WIDTH } from './kit/paper'

const here = import.meta.dir
const root = join(here, '../../..')
const previews = join(root, '.paper-thumbs')

const [slug, ...flags] = Bun.argv.slice(2)
const scenes = [...new Bun.Glob('*.ts').scanSync(join(here, 'scenes'))]
  .map((file) => file.slice(0, -3))
  .toSorted((a, b) => a.localeCompare(b))
if (!slug || !scenes.includes(slug)) {
  console.error(
    `Usage: render.ts <slug> [--save]\nScenes: ${scenes.join(', ')}`,
  )
  process.exit(1)
}

const { default: draw } = (await import(`./scenes/${slug}.ts`)) as {
  default: () => string
}
const svg = draw()
const broken = svg.match(/.{0,60}(?:NaN|undefined).{0,20}/)
if (broken) throw new Error(`The drawing contains "${broken[0]}"`)

const font = await Bun.file(join(here, 'kit/space-grotesk.woff2')).bytes()
const browser = await chromium.launch()
const page = await browser.newPage({
  viewport: { width: WIDTH, height: HEIGHT },
})
await page.setContent(
  `<style>@font-face{font-family:"Space Grotesk";font-weight:300 700;src:url(data:font/woff2;base64,${font.toBase64()})}body{margin:0}svg{display:block}</style>${svg}`,
)
await page.evaluate(() => document.fonts.load('700 100px "Space Grotesk"'))
const png = Buffer.from(await page.screenshot())
await browser.close()

await mkdir(previews, { recursive: true })
await Bun.write(join(previews, `${slug}.png`), png)

/** Real sizes of the picture on the site; `bar` is the text over it. */
const crops = [
  { name: 'article', width: 821, height: 592, bar: 56 },
  { name: 'home, wide', width: 612, height: 432, bar: 104 },
  { name: 'home, narrow', width: 298, height: 432, bar: 128 },
  { name: 'home, tablet', width: 232, height: 432, bar: 150 },
  { name: 'article, phone', width: 358, height: 239, bar: 64 },
  { name: 'link preview', width: 600, height: 315, bar: 0 },
]
const gap = 24
let left = gap
const tiles = []
for (const { width, height, bar } of crops) {
  const tile = sharp(png).resize(width, height, { fit: 'cover' })
  const overlay = Buffer.from(
    `<svg width="${width}" height="${height}"><rect x="12" y="${height - bar - 12}" width="${width - 24}" height="${bar}" rx="20" fill="#415e72" fill-opacity=".85"/></svg>`,
  )
  tiles.push({
    input: await (bar ? tile.composite([{ input: overlay }]) : tile)
      .png()
      .toBuffer(),
    left,
    top: gap,
  })
  left += width + gap
}
await sharp({
  create: {
    width: left,
    height: 592 + 2 * gap,
    channels: 3,
    background: '#f3e2d4',
  },
})
  .composite(tiles)
  .png()
  .toFile(join(previews, `${slug}-crops.png`))
console.log(`Preview: .paper-thumbs/${slug}.png and ${slug}-crops.png`)

if (flags.includes('--save') && !slug.startsWith('_')) {
  const file = join(root, 'src/assets/reads', `${slug}.jpg`)
  const { size } = await sharp(png)
    .jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toFile(file)
  console.log(
    `Saved: src/assets/reads/${slug}.jpg (${Math.round(size / 1024)} KB)`,
  )
}
