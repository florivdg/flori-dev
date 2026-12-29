/**
 * One step per round: fifteen flags up a hill made of paper terraces. A
 * council of robots argues halfway up, the one with the crown decides, and
 * Flori sleeps through most of it.
 */
import { robot, robotArm } from '../kit/cast'
import { floriAsleep, glasses } from '../kit/flori'
import { box, cut, line, poly } from '../kit/path'
import {
  colors,
  createPaper,
  darker,
  lighter,
  mix,
  night,
  place,
} from '../kit/paper'
import {
  codeSheet,
  disc,
  fir,
  flag,
  hill,
  lantern,
  magnifier,
  sky,
  stars,
  stone,
  tuft,
} from '../kit/world'

export default function draw() {
  const p = createPaper(night)
  const { sheet, stroke } = p

  const backdrop =
    sky(p, ['#3a274c', '#5d3f6e', '#b06f86', '#f0a883', '#fbd09a']) +
    stars(
      p,
      [
        [150, 130, 5],
        [330, 330, 4],
        [520, 90, 5],
        [610, 300, 4],
        [780, 170, 5],
        [1010, 110, 4],
        [930, 330, 4],
        [1650, 90, 5],
        [1900, 180, 4],
        [2080, 80, 5],
        [2270, 230, 4],
        [1700, 290, 4],
      ],
      [
        [700, 420, 24],
        [1130, 230, 26],
        [2180, 150, 24],
      ],
    ) +
    p.glow(360, 240, 300, '#fbe8d8', 0.32) +
    // a crescent, cut from one sheet
    sheet(
      'M392,150A98,98 0 1 0 446,300A84,84 0 0 1 392,150z',
      ['#fff3dc', '#fbe3c0'],
      1,
    ) +
    p.glow(1930, 830, 700, '#ffd98a', 0.75) +
    disc(p, 1930, 850, 190, ['#fff0b8', '#fdc878']) +
    hill(p, '-20,860 400,800 900,860 1500,880 2000,850 2420,790', [
      '#a0668c',
      '#7d5083',
    ]) +
    [
      [2150, 850, 190],
      [2250, 846, 240],
      [2340, 842, 180],
      [70, 870, 210],
      [160, 868, 160],
    ]
      .map(([x, y, h]) => fir(p, x, y, h, '#4a3260'))
      .join('')

  // ---- the hill: each terrace is a sheet in front of the one above
  const terraces = [
    { y: 420, x: 1290, half: 190, color: '#d99a9e' },
    { y: 570, x: 1270, half: 350, color: '#c0859c' },
    { y: 730, x: 1250, half: 530, color: '#a5729a' },
    { y: 890, x: 1240, half: 720, color: '#8a5f92' },
    { y: 1050, x: 1230, half: 930, color: '#715086' },
  ]
  const terrace = ({ y, x, half, color }: (typeof terraces)[number]) => {
    const shape = cut(
      `${x - half * 1.5},1700! ${x - half * 1.2},${y + 330} ${x - half},${y + 40} ${x - half * 0.8},${y} ${x},${y - 14} ${x + half * 0.8},${y + 4} ${x + half},${y + 46} ${x + half * 1.2},${y + 330} ${x + half * 1.5},1700!`,
    )
    return (
      sheet(
        shape,
        [lighter(color, 0.12), darker(color, 0.18), darker(color, 0.3)],
        3,
      ) +
      // the lit edge, brighter toward the sunrise
      p.inside(
        shape,
        sheet(
          cut(
            `${x - half * 0.7},${y - 8}! ${x},${y - 14} ${x + half * 0.8},${y + 4} ${x + half},${y + 46} ${x + half * 1.2},${y + 330}! ${x + half * 0.97},${y + 58} ${x + half * 0.78},${y + 18} ${x},${y - 7}`,
          ),
          '#f3c2a4',
          0,
        ),
      )
    )
  }

  // ---- fifteen rounds, one flag each
  const inks = [colors.coral, colors.ochre, colors.teal]
  const rounds = [
    [1722, 1082],
    [1850, 1094],
    [1975, 1122],
    [1020, 902],
    [1712, 916],
    [1832, 950],
    [772, 764],
    [1010, 738],
    [1610, 752],
    [1530, 590],
    [1400, 578],
    [1060, 588],
    [1165, 432],
    [1280, 424],
  ]
  const steps = (from: number, to: number) =>
    rounds
      .slice(from, to)
      .map(([x, y], i) => flag(p, x, y, 92, inks[(from + i) % 3]))
      .join('')
  const trail = (shape: string) =>
    stroke(line(shape), '#ffe6b8', 9, { dash: '2 24', opacity: 0.95 })

  // ---- the council
  const council = (x: number, y: number, scale: number, part: string) =>
    place(part, { x, y, scale })
  const blue = robot(p, {
    color: colors.blue,
    head: 'round',
    mood: 'talking',
    top: 'antenna',
    look: [1, -0.2],
    tilt: 5,
  })
  const green = robot(p, {
    color: colors.teal,
    head: 'box',
    mood: 'stern',
    top: 'lamp',
    look: [-1, -0.2],
    tilt: -5,
  })
  const chief = robot(p, {
    color: '#9b78b0',
    head: 'cone',
    mood: 'happy',
    top: 'crown',
    look: [0.4, -1],
  })
  const climber = robot(p, {
    color: colors.card,
    head: 'tall',
    mood: 'happy',
    base: 'legs',
    look: [0.6, -0.8],
    tilt: 6,
  })
  const reviewer = robot(p, { hood: colors.coral, look: [-1, 0.4] })

  const mountain =
    terrace(terraces[0]) +
    trail('1130,440 1220,428 1310,424') +
    steps(12, 14) +
    flag(p, 1392, 424, 190, colors.coral) +
    terrace(terraces[1]) +
    trail('1545,596 1400,580 1240,574 1060,590') +
    steps(9, 12) +
    terrace(terraces[2]) +
    trail('800,756 960,740 1200,728 1450,738 1620,760') +
    steps(6, 9) +
    council(
      1212,
      742,
      0.74,
      robotArm(p, '-60,-126 -96,-156 -84,-226') +
        climber +
        place(codeSheet(p, 230, 120, { rows: 4, seed: 2 }), {
          x: 0,
          y: -352,
          rotate: -4,
        }) +
        robotArm(p, '62,-126 104,-156 92,-226'),
    ) +
    terrace(terraces[3]) +
    trail('860,912 1050,896 1300,892 1500,902 1680,916 1850,956') +
    steps(3, 6) +
    council(
      900,
      912,
      0.74,
      place(codeSheet(p, 150, 190, { rows: 6, seed: 4 }), {
        x: -150,
        y: -112,
        rotate: -4,
      }) +
        reviewer +
        place(magnifier(p, 44), { x: -138, y: -130, rotate: -58 }) +
        robotArm(p, '-60,-122 -96,-86 -76,-92', colors.coral),
    ) +
    terrace(terraces[4]) +
    trail('900,1096 1050,1078 1240,1064 1500,1066 1720,1080 2000,1126') +
    steps(0, 3) +
    council(
      1115,
      1088,
      0.9,
      robotArm(p, '-60,-126 -108,-110 -112,-60', colors.blue) +
        blue +
        robotArm(p, '62,-126 98,-140 112,-190', colors.blue),
    ) +
    council(
      1352,
      1078,
      0.98,
      robotArm(p, '-60,-126 -96,-100 -88,-58', '#9b78b0') +
        chief +
        robotArm(p, '62,-126 112,-160 118,-236', '#9b78b0'),
    ) +
    council(
      1590,
      1092,
      0.9,
      robotArm(p, '-60,-126 -100,-140 -112,-188', colors.teal) +
        green +
        robotArm(p, '62,-126 102,-98 100,-56', colors.teal),
    )

  const meadow = hill(p, '-20,1110 400,1062 900,1122 1500,1240 2420,1200', [
    '#4f3a68',
    '#33234a',
  ])

  // ---- the tent
  const canvas = '#d89a6a'
  const tent = place(
    p.ground(0, 6, 400, 34) +
      sheet(
        poly('-330,0 -40,-400 40,-430 360,0'),
        [darker(canvas, 0.28), darker(canvas, 0.42)],
        3,
      ) +
      // the lit inside, then the two flaps
      sheet(
        cut('-250,0! -20,-360! 215,0!'),
        ['#ffcf8a', '#f0a060', '#a85f58'],
        0,
      ) +
      p.glow(0, -90, 330, '#ffe3a0', 0.6) +
      place(
        sheet(
          cut('-150,8! -156,-60 -90,-92 40,-86 180,-70 192,-20 176,8!'),
          ['#6f86ac', '#4d628a'],
          2,
        ) +
          stroke(
            line('-60,-88 -52,-40 -62,4') +
              line('30,-86 40,-40 32,4') +
              line('116,-78 126,-36 120,4'),
            '#3f5278',
            4,
            { opacity: 0.6 },
          ) +
          sheet(
            cut(
              '-190,-20! -200,-86 -150,-118 -60,-112 -22,-84 -30,-30! -100,-8',
            ),
            [lighter(colors.peach, 0.3), colors.peach],
            1,
          ) +
          place(floriAsleep(p), { x: -98, y: -18, scale: 0.86, rotate: -14 }) +
          sheet(
            cut('-162,8! -156,-22 -90,-38 -20,-30 40,-62 70,8!'),
            ['#7f96ba', '#5d739c'],
            2,
          ),
        { x: -6, y: 0 },
      ) +
      sheet(
        cut(
          '-20,-376! -110,-250 -200,-130 -330,0! -262,0! -190,-120 -110,-230',
        ),
        [lighter(canvas, 0.2), canvas],
        2,
      ) +
      sheet(
        cut('-20,-376! 90,-250 190,-130 268,0! 190,0! 130,-130 60,-260'),
        [lighter(canvas, 0.1), darker(canvas, 0.08)],
        2,
      ) +
      stroke('M-20,-376V-410', '#5a3a4c', 11, { lift: 1 }),
    { x: 560, y: 1150, scale: 0.98 },
  )
  const camp =
    tent +
    lantern(p, 206, 1186, 1.05) +
    place(glasses(p), { x: 380, y: 1218, scale: 0.8, rotate: -6 }) +
    place(
      sheet(poly('-96,0 -80,-108 80,-108 96,0'), ['#c9c3d6', '#a8a0bc'], 1) +
        sheet(
          poly('-84,-8 -70,-98 70,-98 84,-8'),
          mix(colors.ink, colors.blue, 0.2),
          0,
        ) +
        sheet(box(-104, -4, 208, 14, 6), '#d8d2e2', 2),
      { x: 1030, y: 1236, rotate: 2 },
    ) +
    stone(p, 1560, 1400, 1.2, '#6d5283') +
    stone(p, 2140, 1370, 1.6, '#6d5283') +
    fir(p, 1900, 1420, 330, ['#3a2c54', '#2a1e42']) +
    fir(p, 2060, 1480, 400, ['#33264c', '#251a3a']) +
    [
      [760, 1330, 1.1],
      [180, 1500, 1.4],
      [1400, 1500, 1.3],
      [1740, 1470, 1.1],
      [2290, 1440, 1.4],
    ]
      .map(([x, y, s]) => tuft(p, x, y, s, '#5d6b52'))
      .join('')

  return p.picture(backdrop, mountain, meadow, camp)
}
