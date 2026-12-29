/** Everything in the kit on one sheet. Not a cover: render it to see what is
    there before drawing something new. */
import { robot, robotArm } from '../kit/cast'
import {
  floriAsleep,
  floriConducting,
  floriFromBehind,
  glasses,
} from '../kit/flori'
import { colors, createPaper, day, place } from '../kit/paper'
import {
  codeSheet,
  disc,
  fir,
  flag,
  lantern,
  magnifier,
  musicStand,
  parcel,
  sky,
  spark,
  stone,
  tuft,
} from '../kit/world'

export default function draw() {
  const p = createPaper(day)
  const robots: Parameters<typeof robot>[1][] = [
    { color: colors.blue, head: 'round', mood: 'talking', top: 'antenna' },
    {
      color: colors.teal,
      head: 'box',
      mood: 'happy',
      top: 'lamp',
      base: 'legs',
    },
    { color: '#9b78b0', head: 'cone', top: 'crown' },
    { color: colors.card, head: 'hex', mood: 'stern', tilt: -8 },
    { color: colors.ochre, head: 'tall', mood: 'happy', top: 'antenna' },
    { hood: colors.coral },
  ]
  const swatches = Object.entries(colors).map(([name, hex], i) => {
    const x = 75 + (i % 14) * 162
    const y = 1370 + Math.floor(i / 14) * 125
    return disc(p, x, y, 40, hex) + p.text(name, x, y + 68, 22)
  })
  return p.picture(
    sky(p, colors.taupe),
    ...robots.map((options, i) =>
      place(robot(p, options), { x: 170 + i * 270, y: 460, scale: 1.15 }),
    ),
    place(
      robotArm(p, '-62,-128 -110,-150 -130,-210', colors.blue) +
        robotArm(p, '62,-128 100,-90 150,-110', colors.blue),
      { x: 1830, y: 520, scale: 1.15 },
    ),
    place(floriFromBehind(p), { x: 200, y: 860, scale: 1.1 }),
    place(floriAsleep(p), { x: 560, y: 900, scale: 1.3 }),
    place(glasses(p), { x: 560, y: 980 }),
    place(floriConducting(p), { x: 1090, y: 775, scale: 0.76 }),
    place(codeSheet(p, 230, 160), { x: 1560, y: 700 }),
    place(musicStand(p), { x: 1800, y: 900, scale: 1.1 }),
    place(magnifier(p, 60), { x: 2020, y: 690 }),
    lantern(p, 2230, 900, 1.2),
    parcel(p, 1560, 1180, 190),
    flag(p, 1800, 1180, 190, colors.coral),
    fir(p, 2020, 1180, 230),
    stone(p, 2230, 1100),
    tuft(p, 2230, 1240, 1.2),
    place(spark(p), { x: 2240, y: 260, rotate: 20 }),
    ...swatches,
  )
}
