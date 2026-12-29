/**
 * Two doors, one number, one meter: a container bursting with parcels next to
 * a quiet house. Both are number 1001, so both fill the same quota.
 */
import { box, cut, ellipse, line, poly } from '../kit/path'
import { colors, createPaper, darker, day, lighter, place } from '../kit/paper'
import { disc, fir, hill, parcel, sky, spark, stone, tuft } from '../kit/world'

export default function draw() {
  const p = createPaper(day)
  const { sheet, stroke, group, text } = p

  const plate = (x: number, y: number) =>
    place(
      sheet(
        box(-98, -44, 196, 88, 14),
        [lighter(colors.cream, 0.3), colors.cream],
        1,
      ) +
        stroke(box(-88, -34, 176, 68, 9), colors.ink, 3.5, { opacity: 0.75 }) +
        sheet(ellipse(-76, 0, 5) + ellipse(76, 0, 5), colors.corrugated, 0) +
        text('1001', 0, 21, 60),
      { x, y },
    )

  const landscape =
    sky(p, ['#a49fd1', '#b3a9d6']) +
    disc(p, 1985, 290, 118, colors.sun) +
    [
      [180, 900, 210],
      [290, 910, 165],
      [2050, 905, 190],
      [2150, 915, 240],
      [2260, 910, 170],
    ]
      .map(([x, y, h]) => fir(p, x, y, h))
      .join('') +
    hill(p, '-20,900 420,820 900,850 1500,890 2000,830 2420,880', [
      '#dcbdd3',
      '#c9a4c6',
    ]) +
    hill(p, '-20,1010 500,1040 1100,980 1800,1010 2420,960', [
      '#cdac9c',
      '#c09f90',
    ]) +
    hill(p, '-20,1130 600,1090 1300,1110 1900,1080 2420,1130', [
      '#6d5079',
      '#5b4268',
    ]) +
    hill(p, '-20,1215 700,1180 1500,1185 2420,1230', ['#b797a8', '#8f7085'])

  // ---- the container: a steel box with one door that no longer shuts
  const steel = '#5f7f9c'
  const ribs = (x: number, y: number, w: number, h: number, n: number) =>
    Array.from({ length: n }, (_, i) => {
      const step = w / n
      return (
        sheet(
          box(x + i * step + step * 0.2, y, step * 0.42, h, 5),
          lighter(steel, 0.16),
          0,
        ) +
        sheet(
          box(x + i * step + step * 0.62, y, step * 0.12, h, 3),
          darker(steel, 0.24),
          0,
        )
      )
    }).join('')
  const whale = place(
    sheet(
      cut(
        '-92,6 -86,-30 -52,-54 -8,-56 34,-40 58,-12! 70,-22 66,-48 84,-66! 92,-50 100,-48 118,-58! 122,-34 106,-14 92,-6! 88,26 54,50 4,58 -50,50 -82,32',
      ),
      '#fffaf2',
      1,
    ) +
      sheet(
        cut(
          '-80,4 -74,-24 -46,-43 -8,-45 32,-28 60,2! 76,-14 78,-34 82,-44! 92,-34 100,-34 108,-38! 108,-26 96,-14 82,-10! 76,20 46,39 4,46 -44,39 -72,24',
        ),
        ['#7ba3c4', '#5f86ab'],
        0,
      ) +
      sheet(
        cut('-78,14! -30,24 30,18 66,8! 52,34 6,46 -44,39 -70,26'),
        '#e8eef2',
        0,
      ) +
      sheet(ellipse(-48, -6, 6), colors.ink, 0) +
      stroke(line('-62,12 -52,17 -42,14'), colors.ink, 3.5) +
      stroke(
        'M-22,-62C-24,-78 -40,-82 -44,-72M-22,-62C-20,-80 -4,-84 0,-74',
        '#7ba3c4',
        6,
      ),
    { x: 0, y: 0 },
  )
  const container =
    p.ground(860, 1236, 360, 34) +
    // roof seen from slightly above, then the frame and the dark inside
    group(
      sheet(
        poly('560,400 610,356 1150,356 1130,400'),
        lighter(steel, 0.32),
        0,
      ) +
        sheet(
          box(560, 396, 570, 836, 10),
          [darker(steel, 0.3), darker(steel, 0.42)],
          0,
        ),
      3,
    ) +
    sheet(box(594, 432, 502, 764, 4), ['#33264a', '#291c3a'], 0) +
    // what is inside: far more than fits
    [
      [690, 600, 150, 0],
      [850, 590, 140, -3],
      [1015, 604, 160, 2],
      [1010, 760, 150, 0],
      [1020, 910, 165, 1],
      [1015, 1060, 160, -2],
      [1010, 1196, 150, 0],
    ]
      .map(([x, y, s, r]) => parcel(p, x, y, s, { rotate: r, lift: 1 }))
      .join('') +
    sheet(
      box(560, 396, 570, 40, 6),
      [lighter(steel, 0.1), darker(steel, 0.12)],
      1,
    ) +
    // the door, pushed off its frame
    place(
      group(
        sheet(
          cut(
            '0,0! 26,-14 220,-26 392,6! 420,190 424,420 398,700! 210,722 0,712!',
          ),
          [lighter(steel, 0.06), darker(steel, 0.08)],
          0,
        ) +
          p.inside(
            cut(
              '0,0! 26,-14 220,-26 392,6! 420,190 424,420 398,700! 210,722 0,712!',
            ),
            ribs(10, -40, 420, 800, 8) +
              p.shade(box(330, -40, 120, 800), 0.22, 26) +
              stroke(line('4,2 220,-24 388,8'), lighter(steel, 0.5), 5, {
                opacity: 0.7,
              }),
          ),
        3,
      ) +
        // lock bars and handle
        [92, 318]
          .map((x) =>
            stroke(line(`${x},-6 ${x + 8},340 ${x},706`), '#c9d2da', 11, {
              lift: 1,
            }),
          )
          .join('') +
        stroke('M322,430L236,450', '#c9d2da', 15, { lift: 1 }) +
        plate(276, 150) +
        place(whale, { x: 200, y: 572, scale: 1.05, rotate: -4 }),
      { x: 584, y: 470, rotate: 2.4 },
    ) +
    // hinges that have given up
    [530, 1090]
      .map((y) =>
        sheet(box(556, y, 44, 60, 8), [lighter('#c9d2da', 0.2), '#aab4c0'], 1),
      )
      .join('') +
    // squeezed out over the top and tumbling down in front
    parcel(p, 792, 474, 132, { rotate: -13 }) +
    parcel(p, 968, 482, 106, { rotate: 15 }) +
    parcel(p, 520, 1296, 150, { rotate: -7 }) +
    parcel(p, 1052, 1330, 170, { rotate: 9, lift: 3 }) +
    place(spark(p, colors.cream, 56), { x: 540, y: 470, rotate: -62 })

  // ---- the house next door
  const wall = '#f1d3b8'
  const door = '#b9764a'
  const panel = (x: number, y: number, w: number, h: number) =>
    sheet(box(x, y, w, h, 5), [darker(door, 0.24), darker(door, 0.1)], 0) +
    stroke(`M${x},${y + h}H${x + w}V${y}`, lighter(door, 0.35), 3, {
      opacity: 0.7,
    })
  const house =
    p.ground(1570, 1236, 330, 30) +
    sheet(box(1700, 300, 82, 190, 4), ['#a06b63', '#8a5757'], 2) +
    sheet(box(1686, 288, 110, 34, 5), '#b98078', 1) +
    sheet(
      poly('1310,560 1560,330 1830,560 1830,1232 1310,1232'),
      [lighter(wall, 0.25), wall],
      3,
    ) +
    p.inside(
      poly('1310,560 1560,330 1830,560 1830,1232 1310,1232'),
      p.shade(
        poly('1240,590 1560,300 1900,590 1900,640 1560,352 1240,640'),
        0.35,
        16,
      ),
    ) +
    sheet(
      poly('1244,586 1556,280 1572,280 1896,586 1862,622 1564,346 1276,622'),
      ['#9a5f7d', '#7d4a6d'],
      2,
    ) +
    sheet(ellipse(1564, 478, 44), '#8a5f86', 1) +
    sheet(ellipse(1564, 478, 32), ['#fbe3b0', '#f4c886'], 0) +
    stroke('M1564,446V510M1532,478H1596', '#8a5f86', 7) +
    // door frame, door, step
    sheet(
      box(1390, 640, 268, 592, 8),
      [lighter(wall, 0.7), lighter(wall, 0.45)],
      2,
    ) +
    sheet(
      box(1416, 668, 216, 564, 5),
      [lighter(door, 0.08), darker(door, 0.08)],
      1,
    ) +
    panel(1440, 850, 74, 130) +
    panel(1534, 850, 74, 130) +
    panel(1440, 1010, 74, 180) +
    panel(1534, 1010, 74, 180) +
    sheet(ellipse(1610, 996, 13), ['#fbe0a0', colors.ochre], 1) +
    sheet(box(1366, 1222, 316, 34, 6), ['#d9c3c9', '#b59aa8'], 2) +
    plate(1524, 758) +
    // a window with a plant
    sheet(box(1700, 800, 96, 150, 6), lighter(wall, 0.65), 1) +
    sheet(box(1711, 811, 74, 128, 3), ['#8fa9c6', '#b9c4dc'], 0) +
    stroke('M1748,811V939M1711,872H1785', lighter(wall, 0.65), 7) +
    sheet(box(1692, 944, 112, 20, 5), '#9a5f7d', 1) +
    [1712, 1748, 1784].map((x) => tuft(p, x, 946, 0.42)).join('')

  // ---- one meter for both
  const at = (angle: number, r: number) => {
    const a = (angle * Math.PI) / 180
    return `${Math.cos(a) * r},${Math.sin(a) * r}`
  }
  const arc = (from: number, to: number, color: string) =>
    stroke(`M${at(from, 78)}A78,78 0 0 1 ${at(to, 78)}`, color, 24).replace(
      'stroke-linecap="round"',
      '',
    )
  const cable = (d: string) =>
    stroke(line(d), '#a8432f', 17, { lift: 1 }) +
    stroke(line(d), '#e08a6a', 5, { opacity: 0.8 })
  const meter =
    stroke('M1216,700V1236', '#8a6a86', 30, { lift: 1 }) +
    p.ground(1216, 1240, 50, 10) +
    cable('1216,690 1130,800 1040,780 960,690') +
    cable('1216,690 1290,800 1370,800 1420,760') +
    place(
      sheet(ellipse(0, 0, 128), ['#8d6499', '#6a4a7a'], 3) +
        sheet(
          ellipse(0, 0, 108),
          [lighter(colors.cream, 0.5), colors.cream],
          0,
        ) +
        arc(160, 238, colors.leaf) +
        arc(242, 306, colors.ochre) +
        arc(310, 380, '#cf5a43') +
        text('QUOTA', 0, 66, 30, colors.ink, { spacing: 2 }) +
        place(sheet(poly('-24,-9 82,-3 82,3 -24,9'), colors.ink, 1), {
          x: 0,
          y: 4,
          rotate: 6,
        }) +
        sheet(ellipse(0, 4, 15), [lighter(colors.ink, 0.3), colors.ink], 1),
      { x: 1216, y: 640 },
    ) +
    place(spark(p, '#cf5a43', 62), { x: 1322, y: 540, rotate: 40 })

  const foreground =
    stone(p, 330, 1330, 1.1) +
    stone(p, 2080, 1310, 1.4) +
    [
      [180, 1420, 1.3],
      [420, 1370, 0.9],
      [1290, 1400, 1],
      [1930, 1350, 1],
      [2210, 1430, 1.5],
      [760, 1500, 1.2],
      [1650, 1500, 1.3],
    ]
      .map(([x, y, s]) => tuft(p, x, y, s))
      .join('')

  return p.picture(landscape, house, container, meter, foreground)
}
