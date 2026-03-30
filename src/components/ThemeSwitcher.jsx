import { motion } from 'framer-motion'
import { SERIES, seriesMeta } from '../data/toyData'

const paperTabs = {
  'Industrial Lab': {
    bg: '#c8f542',
    text: '#1a2e00',
    restRotate: -3,
    shadow: 'rgba(90,130,0,0.4)',
  },
  'À La Mode': {
    bg: '#f9b4d4',
    text: '#4a0020',
    restRotate: 2,
    shadow: 'rgba(160,50,90,0.3)',
  },
  'Winter Break': {
    bg: '#a8d8f0',
    text: '#002040',
    restRotate: -1,
    shadow: 'rgba(20,70,130,0.3)',
  },
}

const tapSpring = { type: 'spring', stiffness: 400, damping: 10 }

export default function ThemeSwitcher({ activeSeries, onSelect }) {
  const series = Object.values(SERIES)

  return (
    <div className="relative z-40 flex flex-row items-end justify-center gap-3">
      {series.map((s) => {
        const tab = paperTabs[s]
        const isActive = activeSeries === s

        return (
          <motion.button
            key={s}
            onClick={() => onSelect(s)}
            initial={false}
            animate={{
              y: isActive ? -6 : 4,
              rotate: isActive ? 0 : tab.restRotate,
              scale: isActive ? 1.08 : 1,
              opacity: isActive ? 1 : 0.72,
            }}
            whileHover={{ y: -10, scale: 1.1, opacity: 1, rotate: 0 }}
            whileTap={{ scale: 0.92 }}
            transition={tapSpring}
            aria-pressed={isActive}
            className="relative cursor-pointer select-none"
            style={{
              background: tab.bg,
              color: tab.text,
              paddingTop: 10,
              paddingBottom: 10,
              paddingLeft: 20,
              paddingRight: 20,
              backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 2px, transparent 2px, transparent 8px)',
              borderTop: '1px solid rgba(0,0,0,0.1)',
              borderBottom: '1px solid rgba(0,0,0,0.1)',
              clipPath: 'polygon(3% 0%, 97% 2%, 100% 100%, 0% 98%)',
              boxShadow: isActive
                ? `2px 2px 0 ${tab.shadow}, 5px 5px 0 ${tab.shadow}99, 0 0 0 2px rgba(255,255,255,0.5) inset`
                : `2px 2px 0 ${tab.shadow}, 4px 4px 0 ${tab.shadow}66`,
            }}
          >
            <span className="relative font-hand font-bold text-base leading-tight block whitespace-nowrap">
              {seriesMeta[s].label}
            </span>

            {isActive && (
              <motion.div
                layoutId="tab-indicator"
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 font-hand font-bold text-lg"
                style={{ color: tab.bg, filter: 'drop-shadow(1px 1px 0 rgba(0,0,0,0.25))' }}
                transition={tapSpring}
              >
                ▼
              </motion.div>
            )}
          </motion.button>
        )
      })}

      {/* SVG sketch filter */}
      <svg width="0" height="0" className="absolute pointer-events-none">
        <defs>
          <filter id="sketch" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="4" seed="2" result="noise"/>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.5" xChannelSelector="R" yChannelSelector="G"/>
          </filter>
        </defs>
      </svg>
    </div>
  )
}
