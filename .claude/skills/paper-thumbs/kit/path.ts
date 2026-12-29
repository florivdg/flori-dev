/**
 * Paths drawn through hand-placed points, the way scissors would cut them.
 *
 * A shape is a string of points: `"0,0! 40,-20 80,0!"`. The curve runs smoothly
 * through every point; a point with `!` is a corner.
 */

type Point = [x: number, y: number]
interface Node {
  at: Point
  corner: boolean
}

const round = (n: number) => Math.round(n * 10) / 10
const pair = ([x, y]: Point) => `${round(x)},${round(y)}`

function parse(shape: string): Node[] {
  return shape
    .trim()
    .split(/\s+/)
    .map((token) => {
      const [x, y] = token.replace('!', '').split(',').map(Number)
      if (!Number.isFinite(x) || !Number.isFinite(y))
        throw new Error(`"${token}" is not a point (expected "x,y" or "x,y!")`)
      return { at: [x, y], corner: token.endsWith('!') }
    })
}

function turn(angle: number) {
  while (angle > Math.PI) angle -= 2 * Math.PI
  while (angle < -Math.PI) angle += 2 * Math.PI
  return angle
}

/** John Hobby's estimate for how long a control arm has to be. */
function armLength(out: number, into: number) {
  const { sin, cos, sqrt, SQRT2 } = Math
  return (
    (2 +
      SQRT2 *
        (sin(out) - sin(into) / 16) *
        (sin(into) - sin(out) / 16) *
        (cos(out) - cos(into))) /
    (3 * (1 + 0.5 * (sqrt(5) - 1) * cos(out) + 0.5 * (3 - sqrt(5)) * cos(into)))
  )
}

/** One smooth run between two corners, as a Hobby spline. */
function smoothRun(points: Point[]): string {
  const n = points.length - 1
  if (n === 1) return `L${pair(points[1])}`

  const length: number[] = []
  const heading: number[] = []
  for (let i = 0; i < n; i++) {
    const dx = points[i + 1][0] - points[i][0]
    const dy = points[i + 1][1] - points[i][1]
    length.push(Math.hypot(dx, dy) || 1e-6)
    heading.push(Math.atan2(dy, dx))
  }
  const bend = [0]
  for (let i = 1; i < n; i++) bend.push(turn(heading[i] - heading[i - 1]))
  bend.push(0)

  /* Tridiagonal system for the angle at which the curve leaves each point. */
  const a = [0]
  const b = [1]
  const c = [1]
  const d = [-bend[1]]
  for (let k = 1; k < n; k++) {
    a[k] = 1 / length[k - 1]
    b[k] = 2 / length[k - 1] + 2 / length[k]
    c[k] = 1 / length[k]
    d[k] = (-2 * bend[k]) / length[k - 1] - bend[k + 1] / length[k]
  }
  a[n] = 1
  b[n] = 1
  c[n] = 0
  d[n] = 0
  for (let k = 1; k <= n; k++) {
    const m = a[k] / b[k - 1]
    b[k] -= m * c[k - 1]
    d[k] -= m * d[k - 1]
  }
  const angle: number[] = []
  angle[n] = d[n] / b[n]
  for (let k = n - 1; k >= 0; k--)
    angle[k] = (d[k] - c[k] * angle[k + 1]) / b[k]

  let path = ''
  for (let k = 0; k < n; k++) {
    const out = angle[k]
    const into = -bend[k + 1] - angle[k + 1]
    const r = armLength(out, into) * length[k]
    const s = armLength(into, out) * length[k]
    const [from, to] = [points[k], points[k + 1]]
    path += `C${pair([
      from[0] + r * Math.cos(heading[k] + out),
      from[1] + r * Math.sin(heading[k] + out),
    ])} ${pair([
      to[0] - s * Math.cos(heading[k] - into),
      to[1] - s * Math.sin(heading[k] - into),
    ])} ${pair(to)}`
  }
  return path
}

function through(nodes: Node[]): string {
  let path = `M${pair(nodes[0].at)}`
  let start = 0
  while (start < nodes.length - 1) {
    let end = start + 1
    while (end < nodes.length - 1 && !nodes[end].corner) end++
    path += smoothRun(nodes.slice(start, end + 1).map(({ at }) => at))
    start = end
  }
  return path
}

/** An open line through the points, for strokes. */
export const line = (shape: string) => through(parse(shape))

/** A closed shape through the points. */
export function cut(shape: string): string {
  const nodes = parse(shape)
  const corner = nodes.findIndex((node) => node.corner)
  if (corner >= 0) {
    const from = [...nodes.slice(corner), ...nodes.slice(0, corner + 1)]
    return `${through(from)}z`
  }
  /* No corner to start from: go round three times and keep the middle lap,
     where the ends no longer influence the curve. */
  const lap = nodes.map(({ at }) => at)
  const curves = smoothRun([...lap, ...lap, ...lap, lap[0]]).match(/C[^C]+/g)!
  return `M${pair(lap[0])}${curves.slice(lap.length, 2 * lap.length).join('')}z`
}

/** Straight-edged shape: `"0,0 40,0 40,20"`. */
export const poly = (points: string) =>
  `M${points.trim().split(/\s+/).join('L')}z`

/** Rectangle with rounded corners, from its top left. */
export function box(x: number, y: number, w: number, h: number, r = 0) {
  const c = Math.min(r, w / 2, h / 2)
  return `M${x + c},${y}h${w - 2 * c}q${c},0 ${c},${c}v${h - 2 * c}q0,${c} ${-c},${c}h${2 * c - w}q${-c},0 ${-c},${-c}v${2 * c - h}q0,${-c} ${c},${-c}z`
}

export const ellipse = (x: number, y: number, rx: number, ry = rx) =>
  `M${x - rx},${y}a${rx},${ry} 0 1 0 ${2 * rx},0a${rx},${ry} 0 1 0 ${-2 * rx},0z`
