import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { seriesMeta, rarityStyle } from '../data/toyData'

// ── Jittery / stop-motion spring ─────────────────────────────────────────────
const jitter = { type: 'spring', stiffness: 400, damping: 10 }
const jitterSlow = { type: 'spring', stiffness: 220, damping: 12 }

// ── Card entrance ─────────────────────────────────────────────────────────────
const cardVariants = {
  hidden: { opacity: 0, scale: 0.55, rotate: -6, y: 80 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: -1.5,           // rests at a slight tilt, like a photo pinned to a board
    y: 0,
    transition: { type: 'spring', stiffness: 400, damping: 10 },
  },
  exit: {
    opacity: 0,
    scale: 0.7,
    rotate: 8,
    y: -60,
    transition: { duration: 0.22, ease: 'easeIn' },
  },
}

// ── Box shake ─────────────────────────────────────────────────────────────────
const shakeSeq = [0, -10, 10, -8, 8, -5, 5, -3, 3, 0]

// ── Paper burst pieces ────────────────────────────────────────────────────────
const BURST_COUNT = 18
const BURST_COLORS = [
  '#fde68a','#fb923c','#f9a8d4','#a5f3fc','#bbf7d0','#fff','#fed7aa','#c4b5fd'
]

function PaperBurst() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: BURST_COUNT }).map((_, i) => {
        const angle = (360 / BURST_COUNT) * i + Math.random() * 12
        const dist  = 70 + Math.random() * 90
        const rad   = (angle * Math.PI) / 180
        const tx    = Math.cos(rad) * dist
        const ty    = Math.sin(rad) * dist
        const w     = 10 + Math.random() * 18
        const h     = 6  + Math.random() * 12
        const rot   = Math.random() * 360 - 180
        const color = BURST_COLORS[i % BURST_COLORS.length]
        const delay = 0.85 + Math.random() * 0.2

        return (
          <motion.div
            key={i}
            className="absolute rounded-sm"
            style={{
              width: w, height: h,
              background: color,
              top: '42%', left: '50%',
              marginLeft: -w / 2, marginTop: -h / 2,
              // Torn paper edge via clip
              clipPath: 'polygon(4% 8%, 96% 0%, 100% 88%, 90% 100%, 6% 94%, 0% 12%)',
              border: '1px solid rgba(0,0,0,0.1)',
            }}
            initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
            animate={{ opacity: [1, 1, 0], x: tx, y: ty, rotate: rot, scale: [1, 1.3, 0.5] }}
            transition={{ duration: 0.95, delay, ease: [0.22, 1, 0.36, 1] }}
          />
        )
      })}
    </div>
  )
}

// ── Doodle decorations ────────────────────────────────────────────────────────
function Doodles({ isRare }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Stars */}
      {['top-3 left-4 rotate-12 text-yellow-400','top-4 right-6 -rotate-6 text-pink-400',
        'bottom-8 left-5 rotate-3 text-lime-400'].map((cls, i) => (
        <motion.span
          key={i}
          className={`absolute font-hand text-3xl select-none icon-sketch ${cls}`}
          animate={{ rotate: [0, 8, -4, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 3 + i, repeat: Infinity, ease: 'easeInOut' }}
        >★</motion.span>
      ))}

      {/* Graffiti tag */}
      <motion.span
        className="absolute bottom-3 right-4 font-hand font-bold text-sm text-zinc-600 -rotate-6 select-none"
        animate={{ opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 4, repeat: Infinity }}
      >
        ✦ peach riot ✦
      </motion.span>

      {/* Rare extra sparkle */}
      {isRare && (
        <motion.span
          className="absolute top-6 left-1/2 -translate-x-1/2 font-hand text-yellow-500 text-4xl"
          animate={{ scale: [1, 1.4, 1], rotate: [0, 15, -10, 0] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        >✨</motion.span>
      )}
    </div>
  )
}

// ── Hand-drawn cardboard box ──────────────────────────────────────────────────
function SketchBox({ phase, isRare }) {
  const lidVariants = {
    closed: { rotateX: 0, y: 0, opacity: 1 },
    open: {
      rotateX: -150,
      y: -50,
      opacity: 0,
      transition: { type: 'spring', stiffness: 320, damping: 10, delay: 0.5 },
    },
  }

  return (
    <motion.div
      className="absolute flex flex-col items-center"
      animate={
        phase === 'shake'
          ? { x: shakeSeq, transition: { duration: 0.65, ease: 'easeInOut' } }
          : {}
      }
      exit={{ opacity: 0, scale: 0.4, rotate: 15, y: -30, transition: { duration: 0.18 } }}
    >
      {/* Lid */}
      <motion.div
        style={{
          transformOrigin: 'bottom center',
          transformStyle: 'preserve-3d',
          // SVG sketch filter applied inline via the global filter def
          filter: 'url(#sketch)',
        }}
        variants={lidVariants}
        initial="closed"
        animate={phase === 'shake' ? 'open' : 'closed'}
      >
        <svg width="200" height="64" viewBox="0 0 160 52" fill="none">
          {/* Hand-drawn lid shape */}
          <path
            d="M4 48 Q8 2 78 4 Q152 1 156 48 Z"
            fill={isRare ? '#d97706' : '#a0522d'}
            stroke="#1c1008"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Fold lines */}
          <path d="M80 4 Q82 28 80 48" stroke="#1c100844" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x="50%" y="66%" textAnchor="middle" fontFamily="Caveat, cursive"
            fontSize="12" fontWeight="700" fill="#fff9f0cc">
            PEACH RIOT
          </text>
        </svg>
      </motion.div>

      {/* Box body */}
      <svg
        width="200" height="185" viewBox="0 0 160 148" fill="none"
        style={{ filter: 'url(#sketch)', marginTop: -2 }}
      >
        {/* Main body */}
        <path
          d="M4 2 Q2 74 4 146 Q80 150 156 146 Q158 74 156 2 Z"
          fill={isRare ? '#b45309' : '#8b5e3c'}
          stroke="#1c1008"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Cardboard fold crease */}
        <path d="M80 2 Q78 74 80 146" stroke="#1c100844" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d="M4 74 Q80 70 156 74" stroke="#1c100844" strokeWidth="1" strokeDasharray="3 3" />
        {/* Tape strip with series accent */}
        <rect x="20" y="128" width="120" height="14" rx="2"
          fill={isRare ? '#fbbf24' : '#c8f542'} opacity="0.8" />
        {/* Label patch */}
        <rect x="38" y="32" width="84" height="52" rx="4"
          fill="#fff9f0" opacity="0.85" stroke="#1c100833" strokeWidth="1" />
        <text x="80" y="58" textAnchor="middle" fontFamily="Caveat, cursive"
          fontSize="22" fontWeight="700" fill="#1c1008">
          {isRare ? '★ RARE ★' : '? BOX'}
        </text>
        <text x="80" y="76" textAnchor="middle" fontFamily="Caveat, cursive"
          fontSize="11" fill="#6b5040">
          blind box series
        </text>
      </svg>
    </motion.div>
  )
}

// ── Polaroid frame ────────────────────────────────────────────────────────────
function Polaroid({ toy, isRare }) {
  const meta = seriesMeta[toy.series]

  return (
    <motion.div
      className="polaroid"
      style={{
        rotate: isRare ? '1.5deg' : '-2deg',
        maxWidth: 280,
        position: 'relative',
      }}
      animate={{ rotate: isRare ? [1.5, 2.5, 1.5] : [-2, -1, -2] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Photo area */}
      <div
        className="relative overflow-hidden flex items-center justify-center"
        style={{
          width: 256, height: 256,
          background: `radial-gradient(circle at 40% 30%, ${meta.accent}33, ${meta.accent2}22)`,
          backgroundColor: isRare ? '#fef3c7' : '#f0f4ff',
        }}
      >
        <motion.img
          layoutId={`toy-img-${toy.id}`}
          src={toy.imagePath}
          alt={toy.name}
          className="w-56 h-56 object-contain drop-shadow-lg"
          onError={(e) => {
            e.target.style.display = 'none'
            e.target.nextSibling.style.display = 'flex'
          }}
        />
        <div className="hidden w-56 h-56 items-center justify-center text-7xl" aria-hidden>
          🧸
        </div>

        {/* Rare golden shimmer overlay */}
        {isRare && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(135deg, transparent 30%, rgba(253,224,71,0.25) 50%, transparent 70%)',
            }}
            animate={{ x: [-220, 220] }}
            transition={{ duration: 1.6, delay: 1.1, ease: 'easeInOut', repeat: Infinity, repeatDelay: 2.5 }}
          />
        )}
      </div>

      {/* Handwritten caption strip */}
      <div className="pt-2 pb-1 text-center" style={{ background: '#fff' }}>
        <p className="font-hand font-bold text-2xl text-zinc-800 leading-tight">
          {toy.name}
        </p>
        <p className="font-hand text-lg text-zinc-700">
          {toy.series}
        </p>
      </div>
    </motion.div>
  )
}

// ── Rad Score ─────────────────────────────────────────────────────────────────
function RadScore({ rarity }) {
  const isRare = rarity === 'Rare'
  const icons = isRare
    ? ['🔥','🤘','🔥','🤘','🔥']
    : ['🤘','🤘']
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="font-marker text-xs text-zinc-500" style={{ letterSpacing: '0.08em' }}>RAD SCORE</span>
      <div className="flex gap-0.5">
        {icons.map((icon, i) => (
          <motion.span
            key={i}
            style={{ fontSize: 18, lineHeight: 1 }}
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 10, delay: 0.6 + i * 0.08 }}
          >
            {icon}
          </motion.span>
        ))}
      </div>
    </div>
  )
}

// ── Rarity badge ──────────────────────────────────────────────────────────────
function RarityBadge({ rarity }) {
  return <RadScore rarity={rarity} />
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function UnboxingModal({ toy, onClose, onKeep }) {
  const [phase, setPhase] = useState('box') // 'box' | 'shake' | 'open'
  const isRare = toy.rarity === 'Rare'
  const meta   = seriesMeta[toy.series]

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('shake'), 120)
    const t2 = setTimeout(() => setPhase('open'), 920)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
    >
      {/* Backdrop — kraft paper tint */}
      <motion.div
        className="absolute inset-0 backdrop-blur-[2px]"
        style={{ background: isRare ? 'rgba(60,30,0,0.78)' : 'rgba(28,16,8,0.72)' }}
        onClick={onClose}
      />

      {/* Card */}
      <motion.div
        className="relative z-10 w-full max-w-lg overflow-hidden"
        style={{
          background: '#f5edd8',
          border: '2px solid #1c1008',
          borderRadius: 4,
          // Torn-edge look
          clipPath:
            'polygon(0% 1%, 3% 0%, 98% 1%, 100% 0%, 99% 99%, 97% 100%, 2% 99%, 1% 100%)',
          boxShadow: '6px 6px 0 rgba(0,0,0,0.3), 12px 12px 0 rgba(0,0,0,0.12)',
        }}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        {/* SVG sketch filter (shared with SketchBox / icons) */}
        <svg width="0" height="0" className="absolute pointer-events-none">
          <defs>
            <filter id="sketch" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="4" seed="2" result="noise"/>
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.5" xChannelSelector="R" yChannelSelector="G"/>
            </filter>
          </defs>
        </svg>

        {/* Rarity banner */}
        <div className="flex justify-center pt-3 pb-1">
          <motion.div
            className="font-marker text-sm px-6 py-1"
            style={{
              background: isRare ? 'linear-gradient(90deg, #f59e0b, #fde68a, #f59e0b)' : '#e5e7eb',
              color: isRare ? '#78350f' : '#374151',
              letterSpacing: '0.14em',
              clipPath: 'polygon(2% 0%, 98% 0%, 100% 50%, 98% 100%, 2% 100%, 0% 50%)',
            }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.3, ease: 'easeOut' }}
          >
            {isRare ? '✦ RARE ✦' : '◆ COMMON'}
          </motion.div>
        </div>

        {/* Header */}
        <div className="px-5 pt-2 pb-0 flex items-center justify-between">
          <span className="font-hand font-bold text-2xl text-zinc-800 rotate-[-1deg]">
            peach riot 🍑
          </span>
          <motion.button
            onClick={onClose}
            whileHover={{ scale: 1.15, rotate: 10 }}
            whileTap={{ scale: 0.88 }}
            transition={jitter}
            className="sticker font-hand font-bold text-base px-4 py-1.5 bg-white text-zinc-800 rounded-sm cursor-pointer"
            style={{ border: '1.5px solid #1c1008' }}
            aria-label="Close"
          >
            ✕ close
          </motion.button>
        </div>

        {/* ── Box / reveal stage ── */}
        <div className="relative flex flex-col items-center justify-center min-h-[360px] px-4 py-6">
          <Doodles isRare={isRare} />

          {/* Paper burst fires at open phase */}
          {phase === 'open' && <PaperBurst />}

          {/* Cardboard sketch box */}
          <AnimatePresence>
            {phase !== 'open' && (
              <SketchBox key="box" phase={phase} isRare={isRare} />
            )}
          </AnimatePresence>

          {/* Polaroid toy reveal */}
          <AnimatePresence>
            {phase === 'open' && (
              <motion.div
                key="polaroid"
                initial={{ opacity: 0, scale: 0, rotate: -12, y: 30 }}
                animate={{ opacity: 1, scale: [0, 1.2, 1], rotate: 0, y: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 10, delay: 0.05 }}
              >
                <Polaroid toy={toy} isRare={isRare} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Info panel ── */}
        <AnimatePresence>
          {phase === 'open' && (
            <motion.div
              className="px-6 pb-8 flex flex-col items-center gap-4 text-center"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.55, ...jitterSlow } }}
            >
              <RarityBadge rarity={toy.rarity} />

              {/* Accessory tags */}
              {toy.accessories?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {toy.accessories.map((acc) => (
                    <motion.span
                      key={acc}
                      className="font-hand text-base px-3 py-1 bg-white rounded-sm sticker text-zinc-700"
                      style={{ border: '1.5px solid #d1d5db', rotate: `${Math.random() > 0.5 ? 1 : -1}deg` }}
                      whileHover={{ scale: 1.08, rotate: 0 }}
                      transition={jitter}
                    >
                      {acc}
                    </motion.span>
                  ))}
                </div>
              )}

              <p className="font-hand text-lg text-zinc-800 leading-snug max-w-[300px]">
                {toy.description}
              </p>
              <p className="font-hand text-lg text-zinc-600 leading-snug max-w-[300px]" style={{ rotate: '-0.5deg' }}>
                "{toy.flavourText}"
              </p>

              {/* Keep it — sticker button */}
              <motion.button
                onClick={() => { onKeep?.(toy); onClose() }}
                whileHover={{ scale: 1.07, y: -3, rotate: 1 }}
                whileTap={{ scale: 0.92, rotate: -1 }}
                transition={jitter}
                className="sticker font-hand font-bold text-lg px-10 py-2.5 rounded-sm cursor-pointer mt-1"
                style={{
                  background: isRare
                    ? 'linear-gradient(90deg, #f59e0b, #fde68a)'
                    : meta.accent,
                  color: '#1c1008',
                  border: '2px solid #1c1008',
                  outline: '3px solid #fff',
                  outlineOffset: 2,
                  boxShadow: '3px 3px 0 rgba(0,0,0,0.25)',
                }}
              >
                keep it! ✦
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
