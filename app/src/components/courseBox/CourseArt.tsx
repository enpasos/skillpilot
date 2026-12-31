import type { CourseLook } from '../../utils/publicLearningMap'

const round = (value: number) => Math.round(value * 10) / 10
const range = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => from + index * step)

/** A double strand with a period of 80, so that it can turn without a seam. */
const HELIX = range(-60, 260, 4).map(x => ({ x, y: round(24 * Math.sin(x * Math.PI / 40)), front: Math.cos(x * Math.PI / 40) }))
const strand = (sign: 1 | -1) => HELIX.map(({ x, y }, index) => `${index ? 'L' : 'M'}${x} ${sign * y}`).join('')
const CURVE = range(-10, 170, 4).map((x, index) => `${index ? 'L' : 'M'}${x} ${round(58 - 30 * Math.sin((x - 28) / 23))}`).join('')
const ORBITS = [{ rx: 27, ry: 11, r: 3, at: 64 }, { rx: 46, ry: 19, r: 5, at: 22 }, { rx: 68, ry: 29, r: 3.6, at: 83 }]
const orbit = ({ rx, ry }: { rx: number; ry: number }) => `M${-rx} 0a${rx} ${ry} 0 1 1 ${2 * rx} 0a${rx} ${ry} 0 1 1 ${-2 * rx} 0`
const hexagon = (cx: number, cy: number, r: number) => range(0, 5, 1).map(corner => ({
  x: round(cx + r * Math.sin(corner * Math.PI / 3)), y: round(cy - r * Math.cos(corner * Math.PI / 3)) }))
const RINGS = [hexagon(82, 62, 21), hexagon(82 + 21 * Math.sqrt(3), 62, 21)]
/** The Planck curve with its peak at 44 to the right and 36 up. Hotter by the factor a it is a times as wide and a³ times as high. */
const PLANCK = range(0, 132, 3).map((x, index) => `${index ? 'L' : 'M'}${x} ${round(-36 / 1.4214 * (x / 15.595) ** 3 / (Math.expm1(x / 15.595) || 1))}`).join('')
/** A parliament from above. Neither side has a majority, so the small group in the middle decides. */
const SEATS = [28, 44, 60, 76].flatMap(radius => {
  const seats = Math.round(radius * Math.PI / 13.5)
  return range(0, seats - 1, 1).map(seat => (seat + .5) / seats).map(share => ({
    x: round(96 - radius * Math.cos(share * Math.PI)), y: round(102 - radius * Math.sin(share * Math.PI)), group: share < .42 ? 0 : share < .58 ? 1 : 2 }))
})
const closed = (points: { x: number; y: number }[]) => `M${points.map(({ x, y }) => `${x} ${y}`).join('L')}Z`

const PICTURES: Readonly<Record<CourseLook, () => React.ReactNode>> = {
  biology: () => <g transform="translate(20 62) rotate(-19 80 0)"><g className="lum-art-helix">
    {HELIX.filter(({ x, y }) => x % 8 === 4 && Math.abs(y) > 4).map(({ x, y }) => <g key={x} strokeWidth="2">
      <path d={`M${x} ${y}V0`} opacity=".7" /><path d={`M${x} 0V${-y}`} opacity=".32" /></g>)}
    <path d={strand(-1)} strokeWidth="3" opacity=".4" /><path d={strand(1)} strokeWidth="3.6" />
    {HELIX.filter(({ x }) => x % 16 === 4).map(({ x, y, front }) => <circle key={x} cx={x} cy={y} r={round(3.4 + front)} className="lum-art-solid" />)}
  </g></g>,
  chemistry: () => <>
    <g className="lum-art-bubbles lum-art-solid">{[[52, 100, 3], [70, 106, 5], [101, 104, 3.4], [128, 108, 6], [150, 101, 3.6]].map(([cx, cy, r]) =>
      <circle key={cx} cx={cx} cy={cy} r={r} />)}</g>
    <g className="lum-art-molecule" strokeWidth="2.6">
      {RINGS.map((ring, index) => <path key={index} d={closed(ring)} />)}
      <circle cx="82" cy="62" r="12.5" opacity=".45" /><path d={`M${RINGS[0][5].x} ${RINGS[0][5].y}L46 38M${RINGS[1][1].x} ${RINGS[1][1].y}L155 36M${RINGS[1][0].x} ${RINGS[1][0].y}V18`} />
      {[...RINGS[0], ...RINGS[1].slice(0, 4)].map(({ x, y }) => <circle key={`${x} ${y}`} cx={x} cy={y} r="3.8" className="lum-art-solid" />)}
      <circle cx="46" cy="38" r="6.5" className="lum-art-solid" /><circle cx="155" cy="36" r="7.5" className="lum-art-solid" />
      <circle cx={RINGS[1][0].x} cy="17" r="5.4" className="lum-art-solid" />
    </g></>,
  // A market: when more is wanted at every price, the point where supply and demand meet moves up along the supply.
  economics: () => <>
    <path d="M28 112V10M23 17l5-8 5 8M28 112H162M155 107l8 5-8 5" strokeWidth="1.8" opacity=".6" />
    <path d="M44 96.4L146 25" strokeWidth="3.4" /><path d="M44 23.6L140 90.8" strokeWidth="3.4" opacity=".6" className="lum-art-demand" />
    <circle cx="96" cy="60" r="6" className="lum-art-solid lum-art-equilibrium" />
  </>,
  mathematics: () => <>
    <path d={`${range(16, 156, 20).map(x => `M${x} 0V120`).join('')}${range(18, 118, 20).map(y => `M0 ${y}H170`).join('')}`} strokeWidth="1" opacity=".28" />
    <path d="M36 118V4M31 11l5-8 5 8M0 98H164M157 93l8 5-8 5" strokeWidth="1.8" opacity=".6" />
    <path d={CURVE} strokeWidth="3.4" />
    <g className="lum-art-tangent" style={{ offsetPath: `path("${CURVE}")` }}><path d="M-30 0H30" strokeWidth="2" opacity=".75" /><circle r="5.4" className="lum-art-solid" /></g>
  </>,
  physics: () => <g transform="translate(98 58) rotate(-17)">
    {ORBITS.map(entry => <path key={entry.rx} d={orbit(entry)} strokeWidth="1.8" opacity=".5" />)}
    <circle r="15" className="lum-art-solid" opacity=".2" /><circle r="9" className="lum-art-solid lum-art-sun" />
    {ORBITS.map(entry => <circle key={entry.rx} r={entry.r} className="lum-art-solid lum-art-planet"
      style={{ offsetPath: `path("${orbit(entry)}")`, offsetDistance: `${entry.at}%`, '--at': `${entry.at}%`, '--turn': `${entry.rx / 9}s` } as React.CSSProperties} />)}
  </g>,
  politics: () => <>
    {[1, 1, .38].map((opacity, group) => <g key={group} className={`lum-art-solid${group === 1 ? ' lum-art-middle' : ''}`} opacity={opacity}>
      {SEATS.filter(seat => seat.group === group).map(({ x, y }) => <circle key={`${x} ${y}`} cx={x} cy={y} r="4.6" />)}</g>)}
    <path d="M84 109H108M89 109V100H103V109" strokeWidth="2.4" />
  </>,
  'linear-algebra': () => <g className="lum-art-plane">
    <path d={`${range(-60, 180, 20).map(x => `M${x} -90V90`).join('')}${range(-80, 80, 20).map(y => `M-100 ${y}H200`).join('')}`} strokeWidth="1" opacity=".32" />
    <path d="M0 0H60V-40H0Z" className="lum-art-solid" stroke="none" opacity=".22" /><path d="M0 -40H60V0" strokeWidth="1.6" strokeDasharray="4 3" opacity=".7" />
    <path d="M0 0H57M0 0V-37" strokeWidth="3.6" /><path d="M49 -6L61 0L49 6ZM-6 -29L0 -41L6 -29Z" className="lum-art-solid" strokeWidth="1" />
    <circle r="4" className="lum-art-solid" />
  </g>,
  radiation: () => <>
    <path d={`${range(42, 142, 20).map(x => `M${x} 0V104`).join('')}${range(24, 84, 20).map(y => `M22 ${y}H170`).join('')}`} strokeWidth="1" opacity=".28" />
    <path d="M22 108V8M17 15l5-8 5 8M18 104H164M157 99l8 5-8 5" strokeWidth="1.8" opacity=".6" />
    <g transform="translate(22 104)">
      <path d={PLANCK} strokeWidth="2" opacity=".5" />
      <g className="lum-art-planck"><path d={`${PLANCK}V0Z`} className="lum-art-solid" opacity=".16" /><path d={PLANCK} strokeWidth="3.4" vectorEffect="non-scaling-stroke" /></g>
      <circle r="5.4" className="lum-art-solid lum-art-peak" />
    </g>
  </>,
}

/** The picture of a subject behind the box. It moves while the box is pointed at, and shows no information of its own. */
export function CourseArt({ look }: { look: CourseLook }) {
  return <svg className="lum-course-art" data-look={look} viewBox="0 0 170 120" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"
    fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    {PICTURES[look]()}
    <g className="lum-art-sparks">{[[24, 26, 1.1], [150, 88, .8], [122, 12, .7]].map(([x, y, size]) =>
      <g key={x} transform={`translate(${x} ${y}) scale(${size})`}><path d="M0-8Q.9-.9 8 0Q.9.9 0 8Q-.9.9-8 0Q-.9-.9 0-8Z" /></g>)}</g>
  </svg>
}
