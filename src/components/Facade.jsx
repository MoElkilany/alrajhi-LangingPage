import { motion, useReducedMotion } from 'framer-motion'

/** The same drawing as in the app: one of our buildings, sketched from the ground up before its windows light up. */
const GROUND = 168
const LEFT = 58
const RIGHT = 232
const ROOF = 42
const MID = (LEFT + RIGHT) / 2
const FLOORS = [0, 1, 2]
const BAYS = [{ x: 70, w: 18 }, { x: 104, w: 37 }, { x: 149, w: 37 }, { x: 202, w: 18 }]
const SECONDS = 2.4

const floorY = (floor) => ROOF + 12 + floor * 32

/** The two bays in the middle are arched balconies. */
function windowPath(floor, bay) {
  const { x, w } = BAYS[bay]
  const top = floorY(floor)
  const bottom = top + 23
  if (bay === 0 || bay === 3) return `M${x} ${top}h${w}v23h${-w}z`
  return `M${x} ${bottom}V${top + 9}Q${x} ${top} ${x + w / 2} ${top}Q${x + w} ${top} ${x + w} ${top + 9}V${bottom}z`
}

function balusters(floor) {
  const bottom = floorY(floor) + 23
  return [1, 2].map((bay) => {
    const { x, w } = BAYS[bay]
    const bars = Array.from({ length: 6 }, (_, n) => `M${x + 5 + n * 5.4} ${bottom - 8}V${bottom}`).join('')
    return `M${x} ${bottom - 8}h${w}${bars}`
  }).join('')
}

// In the order a hand would draw them.
const STROKES = [
  `M4 ${GROUND}H286`,
  `M18 ${GROUND}V104H${LEFT - 6}M272 ${GROUND}V92H${RIGHT + 6}`,
  `M${LEFT} ${GROUND}V${ROOF}M${RIGHT} ${GROUND}V${ROOF}`,
  `M${LEFT - 6} ${ROOF}H${RIGHT + 6}M${LEFT - 3} ${ROOF + 5}H${RIGHT + 3}`,
  `M${MID - 46} ${ROOF}Q${MID - 40} ${ROOF - 16} ${MID - 22} ${ROOF - 17}Q${MID} ${ROOF - 40} ${MID + 22} ${ROOF - 17}Q${MID + 40} ${ROOF - 16} ${MID + 46} ${ROOF}`,
  ...FLOORS.flatMap((floor) => [
    ...BAYS.map((_, bay) => windowPath(floor, bay)),
    `M${LEFT} ${floorY(floor) + 27}H${RIGHT}`,
    balusters(floor),
  ]),
  `M${MID - 11} ${GROUND}V156Q${MID} 146 ${MID + 11} 156V${GROUND}M${MID} ${GROUND}V151`,
]

/** Floor and bay of the lit windows, in lighting order. */
const LIT = [[1, 2], [0, 0], [2, 1], [0, 2], [1, 3], [2, 0]]

const stroke = {
  hidden: { pathLength: 0, opacity: 0 },
  shown: (index) => {
    const delay = (index / STROKES.length) * 0.62 * SECONDS
    return { pathLength: 1, opacity: 1, transition: { pathLength: { delay, duration: 0.2 * SECONDS, ease: 'easeInOut' }, opacity: { delay, duration: 0.01 } } }
  },
}

const light = {
  hidden: { opacity: 0 },
  shown: (order) => ({ opacity: 1, transition: { delay: (0.58 + order * 0.055) * SECONDS, duration: 0.12 * SECONDS } }),
}

/** The lines take the text colour. */
export default function Facade({ className = '' }) {
  const still = useReducedMotion()
  return (
    <motion.svg
      viewBox="0 0 290 176"
      aria-hidden="true"
      fill="none"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={still ? false : 'hidden'}
      whileInView="shown"
      viewport={{ once: true, amount: 0.4 }}
      className={className}
    >
      {LIT.map(([floor, bay], order) => (
        <motion.path key={order} d={windowPath(floor, bay)} variants={light} custom={order} className="fill-accent" />
      ))}
      {STROKES.map((d, index) => <motion.path key={index} d={d} variants={stroke} custom={index} stroke="currentColor" />)}
    </motion.svg>
  )
}
