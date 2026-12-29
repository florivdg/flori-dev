/**
 * An orchestra of robots playing from sheets of code. Flori gives the next cue;
 * the one in the hood, from another vendor, is still checking the last bar.
 */
import { robot, robotArm } from '../kit/cast'
import { floriConducting } from '../kit/flori'
import { box, cut, ellipse, poly } from '../kit/path'
import {
  type Paper,
  HEIGHT,
  WIDTH,
  colors,
  createPaper,
  day,
  lighter,
  place,
} from '../kit/paper'
import {
  disc,
  fir,
  hill,
  magnifier,
  musicStand,
  sky,
  spark,
} from '../kit/world'

function rostrum(p: Paper) {
  const { sheet, stroke } = p
  return (
    p.ground(8, 81, 330, 52) +
    sheet('M-315,0H315V70A315,65 0 0 1 -315,70Z', ['#913f59', '#6b3458'], 2) +
    stroke('M-315,51A315,65 0 0 0 315,51', colors.ochre, 8) +
    sheet(ellipse(0, 0, 319, 73), [colors.sun, colors.ochre], 2) +
    sheet(ellipse(0, -6, 314, 68), ['#c37672', '#a55868'], 1)
  )
}

export default function draw() {
  const p = createPaper(day)
  const { sheet, stroke } = p

  // ---- the painted backdrop: a sunset over the hills
  const backdrop =
    sky(p, ['#e9a98f', '#f3c9a2', '#f8dfbd']) +
    p.glow(1190, 460, 680, '#fff0c0', 0.7) +
    disc(p, 1183, 474, 228, ['#ffe9b0', '#fdcf8a']) +
    [
      [702, 571, 167],
      [1747, 566, 148],
    ]
      .map(([x, y, h]) => fir(p, x, y, h, '#8a6382'))
      .join('') +
    hill(p, '-20,560 500,520 1000,590 1500,580 1950,530 2420,580', [
      '#d9a3b4',
      '#c58fae',
    ]) +
    hill(p, '-20,660 700,620 1300,650 1900,615 2420,670', [
      '#a874a0',
      '#8d6499',
    ])

  // ---- two steps above the apron of the stage
  const step = (y: number, half: number, top: string, front: string) =>
    sheet(
      cut(
        `${1200 - half},${y + 40}! ${1200 - half * 0.6},${y - 16} 1200,${y - 34} ${1200 + half * 0.6},${y - 16} ${1200 + half},${y + 40}! ${1200 + half},${HEIGHT + 40}! ${1200 - half},${HEIGHT + 40}!`,
      ),
      front,
      3,
    ) +
    sheet(
      cut(
        `${1200 - half},${y + 40}! ${1200 - half * 0.6},${y - 16} 1200,${y - 34} ${1200 + half * 0.6},${y - 16} ${1200 + half},${y + 40}! ${1200 + half * 0.6},${y + 92} 1200,${y + 78} ${1200 - half * 0.6},${y + 92}`,
      ),
      top,
      0,
    )

  const player = (
    x: number,
    y: number,
    scale: number,
    seed: number,
    options: Parameters<typeof robot>[1],
  ) =>
    place(
      robot(p, options) +
        p.ground(4, 26, 38, 5) +
        robotArm(p, '-64,-126 -104,-96 -82,-66', options?.color) +
        robotArm(p, '66,-126 106,-96 84,-66', options?.color) +
        place(musicStand(p, seed, { width: 150, height: 96 }), {
          x: 4,
          y: 26,
          scale: 0.72,
        }),
      { x, y, scale },
    )

  const orchestra =
    step(664, 1060, '#7d5a8c', '#5d4170') +
    player(1913, 709, 1.11, 1, {
      color: colors.blue,
      head: 'round',
      mood: 'happy',
      top: 'antenna',
      look: [-0.6, 0.6],
      tilt: -5,
    }) +
    player(508, 705, 1.09, 4, {
      color: colors.teal,
      head: 'box',
      mood: 'talking',
      top: 'lamp',
      look: [0.8, 0.2],
      tilt: 4,
    }) +
    // the reviewer from the other vendor
    place(
      robot(p, { hood: colors.coral, look: [-0.7, 0.8], tilt: -5 }) +
        p.ground(-81, 24, 40, 5) +
        place(musicStand(p, 5, { width: 170, height: 120 }), {
          x: -81,
          y: 24,
          scale: 0.86,
        }) +
        place(magnifier(p, 42), { x: -50, y: -122, rotate: -58 }) +
        robotArm(p, '64,-124 93,-48 46,-64', colors.coral),
      { x: 1557, y: 660, scale: 1.16 },
    ) +
    step(1060, 1230, '#8f6a9c', '#6a4a7c') +
    player(838, 1097, 1.06, 2, {
      color: '#b393c8',
      head: 'cone',
      mood: 'calm',
      top: 'crown',
      look: [0.9, -0.5],
      tilt: -3,
    }) +
    player(1574, 1107, 0.95, 3, {
      color: colors.ochre,
      head: 'tall',
      mood: 'happy',
      look: [-0.8, 0.2],
      tilt: -5,
    }) +
    hill(p, '-40,1258 540,1196 1300,1177 1970,1207 2440,1260', [
      '#a07cab',
      '#785886',
    ])

  // ---- the curtain that frames it all
  const folds = (side: 1 | -1) => {
    const x = (at: number) => (side > 0 ? at : WIDTH - at)
    const drape = cut(
      `${x(-30)},-30! ${x(400)},-30! ${x(392)},260 ${x(330)},620 ${x(205)},930! ${x(236)},1180 ${x(250)},1430 ${x(262)},1640! ${x(-30)},1640!`,
    )
    return (
      sheet(
        drape,
        side > 0 ? ['#8a4a6d', '#6d3a5c'] : ['#854769', '#693859'],
        3,
      ) +
      p.inside(
        drape,
        [70, 160, 250, 335]
          .map((at) =>
            p.shade(
              cut(
                `${x(at)},-40! ${x(at * 0.96)},300 ${x(at * 0.78)},640 ${x(at * 0.52)},930! ${x(at * 0.62)},1300 ${x(at * 0.7)},1650! ${x(at * 0.7 + 26)},1650! ${x(at * 0.62 + 22)},1300 ${x(at * 0.52 + 14)},930! ${x(at * 0.8 + 26)},640 ${x(at * 0.98 + 34)},300 ${x(at + 38)},-40!`,
              ),
              0.3,
              9,
            ),
          )
          .join(''),
      ) +
      sheet(
        cut(
          `${x(-30)},902! ${x(100)},934 ${x(216)},910! ${x(222)},956! ${x(100)},984 ${x(-30)},954!`,
        ),
        [colors.sun, colors.ochre],
        2,
      )
    )
  }
  const scallops = Array.from({ length: 8 }, (_, i) => {
    const w = WIDTH / 8
    return sheet(
      cut(
        `${i * w - 12},-30! ${i * w - 12},96! ${i * w + w * 0.25},168 ${i * w + w * 0.75},168 ${(i + 1) * w + 12},96! ${(i + 1) * w + 12},-30!`,
      ),
      i % 2 ? ['#7d4166', '#8f4f73'] : ['#87486c', '#9a587c'],
      2,
    )
  }).join('')
  const curtain =
    folds(1) +
    folds(-1) +
    scallops +
    sheet(
      box(-20, -20, WIDTH + 40, 58),
      [lighter(colors.ochre, 0.2), colors.ochre],
      2,
    )

  // ---- a few notes in the air
  const note = (
    x: number,
    y: number,
    scale: number,
    rotate: number,
    color: string,
  ) =>
    place(
      p.group(
        sheet(ellipse(-30, 0, 19, 14) + ellipse(34, -8, 19, 14), color, 0) +
          stroke('M-14,-4V-84M50,-12V-92', color, 8) +
          sheet(poly('-18,-88 54,-98 54,-74 -18,-64'), color, 0),
        1,
      ),
      { x, y, scale, rotate },
    )
  const notes =
    place(spark(p, colors.brick, 44), { x: 812, y: 318, rotate: -17 }) +
    note(598, 324, 0.87, -12, '#6a4a7c') +
    note(1793, 332, 0.88, -7, '#6a4a7c') +
    note(915, 320, 0.79, 10, colors.brick) +
    place(
      p.group(
        sheet(ellipse(-14, 0, 20, 14), colors.brick, 0) +
          stroke('M2,0V-83', colors.brick, 8) +
          sheet(
            cut('0,-87! 14,-69 35,-50 37,-26! 20,-43 0,-51!'),
            colors.brick,
            0,
          ),
        1,
      ),
      { x: 1429, y: 318, scale: 0.82, rotate: 12 },
    )

  const lights = [355, 541, 727, 1673, 1859, 2045]
    .map((x) => {
      const y = 1298 + Math.abs(x - 1200) * 0.084
      return place(
        p.ground(2, 4, 58) +
          p.glow(0, -38, 164, colors.sun, 0.54) +
          sheet(ellipse(0, -36, 31), [colors.cream, colors.sun], 1) +
          sheet(
            poly('-51,1 -39,-33 39,-33 51,1'),
            [colors.plum, colors.ink],
            2,
          ),
        { x, y },
      )
    })
    .join('')

  const foreground =
    place(rostrum(p), { x: 1190, y: 1300 }) +
    place(floriConducting(p), { x: 1190, y: 662 })
  return p.picture(backdrop, orchestra, notes, lights, curtain, foreground)
}
