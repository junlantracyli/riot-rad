import { useState, useCallback } from 'react'
import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Music, Music2, Star, Zap, Heart, Guitar,
  Drumstick, Mic2, Radio, Sparkles, Crown, Pizza,
} from 'lucide-react'

import ThemeSwitcher from './components/ThemeSwitcher'
import VendingMachine from './components/VendingMachine'
import UnboxingModal from './components/UnboxingModal'
import CollectionCard from './components/CollectionCard'
import LandingIntro from './components/LandingIntro'
import { toyData, SERIES } from './data/toyData'

function pickToy(series, keptToys) {
  const pool = toyData.filter((t) => t.series === series && !keptToys.find(k => k.id === t.id))
  // if all in series are collected, fall back to full pool
  const source = pool.length > 0 ? pool : toyData.filter((t) => t.series === series)
  return source[Math.floor(Math.random() * source.length)]
}

// ── SVG filter definitions — defined once, used everywhere via url(#hand-drawn)
function SvgFilters() {
  return (
    <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden>
      <defs>
        {/* Pencil-sketch displacement — wobbles the geometry of any element */}
        <filter id="hand-drawn" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.035"
            numOctaves="5"
            seed="8"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="3"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Slightly heavier wobble for larger icons */}
        <filter id="hand-drawn-lg" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.028"
            numOctaves="5"
            seed="14"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="4"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Legacy sketch filter — keep for backward compat with ThemeSwitcher */}
        <filter id="sketch" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="4" seed="2" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.5" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
    </svg>
  )
}

// ── Each doodle icon config ───────────────────────────────────────────────────
// pos: Tailwind position classes   rot: CSS rotate string
// filter: which SVG filter id      animate: optional framer variant
const DOODLES = [
  // top-left cluster
  { Icon: Star,      size: 32, color: '#f59e0b', pos: 'top-8   left-[18%]', rot: '14deg',  filter: 'hand-drawn',    animate: true  },
  { Icon: Music,     size: 28, color: '#e85d04', pos: 'top-16  left-[12%]', rot: '-9deg',  filter: 'hand-drawn'                    },
  { Icon: Sparkles,  size: 22, color: '#84cc16', pos: 'top-5   left-[28%]', rot: '20deg',  filter: 'hand-drawn'                    },

  // top-right cluster
  { Icon: Guitar,    size: 36, color: '#c026d3', pos: 'top-10  right-[12%]', rot: '-15deg', filter: 'hand-drawn-lg', animate: true  },
  { Icon: Music2,    size: 24, color: '#f472b6', pos: 'top-24  right-[18%]', rot: '8deg',   filter: 'hand-drawn'                    },
  { Icon: Zap,       size: 26, color: '#fbbf24', pos: 'top-6   right-[22%]', rot: '-6deg',  filter: 'hand-drawn'                    },

  // left edge
  { Icon: Mic2,      size: 30, color: '#e85d04', pos: 'top-[38%] left-[8%]',  rot: '-20deg', filter: 'hand-drawn',   animate: true  },
  { Icon: Drumstick, size: 28, color: '#78716c', pos: 'top-[52%] left-[5%]',  rot: '12deg',  filter: 'hand-drawn'                    },

  // right edge
  { Icon: Heart,     size: 28, color: '#f9a8d4', pos: 'top-[42%] right-[6%]', rot: '10deg',  filter: 'hand-drawn',   animate: true  },
  { Icon: Radio,     size: 30, color: '#60a5fa', pos: 'top-[60%] right-[8%]', rot: '-8deg',  filter: 'hand-drawn'                    },

  // bottom-left
  { Icon: Pizza,     size: 32, color: '#fb923c', pos: 'bottom-16 left-[10%]', rot: '-12deg', filter: 'hand-drawn',   animate: true  },
  { Icon: Star,      size: 20, color: '#84cc16', pos: 'bottom-32 left-[6%]',  rot: '18deg',  filter: 'hand-drawn'                    },

  // bottom-right
  { Icon: Crown,     size: 28, color: '#fbbf24', pos: 'bottom-20 right-[10%]',rot: '6deg',   filter: 'hand-drawn',   animate: true  },
  { Icon: Sparkles,  size: 22, color: '#c4b5fd', pos: 'bottom-8  right-[16%]',rot: '-10deg', filter: 'hand-drawn'                    },
]

// font classes map to CSS utilities defined in index.css
// pos is spread as props onto motion.span (className approach won't work for
// arbitrary values, so we pass style instead via the render loop)
const TEXT_DOODLES = [
  // ── big splashy statements ──
  { text: 'rock on!! 🤘',    pos: { top: '30%',    left: '3%'   }, rot: '-13deg', font: 'font-marker',     size: 'text-2xl',  color: 'text-orange-500', wiggle: true  },
  { text: 'luv this!! ♥',    pos: { top: '18%',    right: '4%'  }, rot:   '9deg', font: 'font-hand',       size: 'text-3xl',  color: 'text-pink-500',   pulse: true   },
  { text: 'NEED IT.',        pos: { bottom: '28%', right: '3%'  }, rot:  '-8deg', font: 'font-marker',     size: 'text-xl',   color: 'text-violet-500'                },
  { text: 'so cute omg',     pos: { top: '66%',    left: '3%'   }, rot:   '7deg', font: 'font-schoolbell', size: 'text-2xl',  color: 'text-lime-600',   pulse: true, delay: 1 },

  // ── medium scribbles ──
  { text: '*obsessed*',      pos: { top: '47%',    right: '3%'  }, rot:  '11deg', font: 'font-patrick',    size: 'text-lg',   color: 'text-sky-500',    wiggle: true, delay: 0.5 },
  { text: 'instant fave ★',  pos: { bottom: '16%', left: '5%'   }, rot:  '-6deg', font: 'font-hand',       size: 'text-xl',   color: 'text-amber-600'                },
  { text: 'mine!! 🍑',       pos: { top: '11%',    left: '13%'  }, rot:  '16deg', font: 'font-schoolbell', size: 'text-lg',   color: 'text-rose-400'                 },
  { text: 'gimme gimme',     pos: { top: '57%',    left: '2%'   }, rot: '-10deg', font: 'font-patrick',    size: 'text-base', color: 'text-teal-500',   wiggle: true, delay: 1.2 },

  // ── tiny margin notes ──
  { text: 'series 01',       pos: { bottom: '8%',  right: '18%' }, rot:  '-3deg', font: 'font-marker',     size: 'text-sm',   color: 'text-zinc-600',   pulse: true   },
  { text: 'PEACH RIOT™',     pos: { top: '9%',     right: '7%'  }, rot:  '-5deg', font: 'font-marker',     size: 'text-sm',   color: 'text-zinc-600',   pulse: true, delay: 0.8 },
  { text: '✦ peach riot ✦',  pos: { bottom: '12%', right: '7%'  }, rot:   '4deg', font: 'font-hand',       size: 'text-base', color: 'text-zinc-600',   pulse: true, delay: 1.5 },
  { text: 'limited ed.',     pos: { top: '22%',    left: '4%'   }, rot: '-18deg', font: 'font-patrick',    size: 'text-sm',   color: 'text-zinc-700'                 },
  { text: '9 figs total!',   pos: { bottom: '40%', right: '2%'  }, rot:  '14deg', font: 'font-schoolbell', size: 'text-base', color: 'text-indigo-600'               },
  { text: 'who is poppy??',  pos: { top: '78%',    right: '4%'  }, rot:  '-9deg', font: 'font-hand',       size: 'text-base', color: 'text-fuchsia-600', wiggle: true, delay: 2 },
  { text: 'collect em all',  pos: { bottom: '52%', left: '2%'   }, rot:   '5deg', font: 'font-schoolbell', size: 'text-sm',   color: 'text-zinc-700'                 },
]

// Deterministic fly-in origin per index — comes from screen edges
function getFlyIn(i) {
  const origins = [
    { x: -180, y: -120 }, { x:  180, y: -100 }, { x: -200, y:   60 },
    { x:  200, y:   80 }, { x:  -160, y: 200 }, { x:  180, y:  160 },
    { x:  -80, y: -180 }, { x:   80, y: -160 }, { x: -220, y:  -40 },
    { x:  220, y:  -60 }, { x: -100, y:  220 }, { x:  120, y:  200 },
    { x:  -60, y: -200 }, { x:  160, y: -180 },
  ]
  return origins[i % origins.length]
}

function DoodleIcon({ doodle, index, entered }) {
  const { Icon, size, color, pos, rot, filter, animate: shouldAnimate } = doodle
  const flyIn = getFlyIn(index)
  const flyDelay = 0.3 + index * 0.055

  return (
    <motion.div
      className={`absolute ${pos}`}
      style={{ filter: `url(#${filter})`, color }}
      initial={{ x: flyIn.x, y: flyIn.y, opacity: 0, scale: 0.4, rotate: rot }}
      animate={entered ? { x: 0, y: 0, opacity: 1, scale: 1, rotate: rot } : undefined}
      transition={{ type: 'spring', stiffness: 220, damping: 18, delay: flyDelay }}
    >
      {shouldAnimate ? (
        <motion.div
          animate={{ rotate: [rot, `${parseFloat(rot) + 8}deg`, `${parseFloat(rot) - 5}deg`, rot], scale: [1, 1.1, 1] }}
          transition={{ duration: 4 + (index % 3), repeat: Infinity, ease: 'easeInOut', delay: flyDelay + 0.8 }}
        >
          <Icon size={size} strokeWidth={1.8} stroke="currentColor" fill="none" />
        </motion.div>
      ) : (
        <Icon size={size} strokeWidth={1.8} stroke="currentColor" fill="none" />
      )}
    </motion.div>
  )
}

function TextDoodle({ doodle, index, entered }) {
  const { text, pos, rot, font, size, color, pulse, wiggle, delay = 0 } = doodle
  const flyIn = getFlyIn(index + DOODLES.length)
  const flyDelay = 0.5 + index * 0.04

  return (
    <motion.div
      className={`absolute select-none ${font} ${size} ${color}`}
      style={{ rotate: rot, filter: 'url(#hand-drawn)', lineHeight: 1.1, ...pos }}
      initial={{ x: flyIn.x, y: flyIn.y, opacity: 0, scale: 0.3 }}
      animate={entered ? { x: 0, y: 0, opacity: 1, scale: 1 } : undefined}
      transition={{ type: 'spring', stiffness: 200, damping: 16, delay: flyDelay }}
    >
      {wiggle ? (
        <motion.span
          animate={{ rotate: [parseFloat(rot), parseFloat(rot) + 6, parseFloat(rot) - 4, parseFloat(rot)], scale: [1, 1.06, 1] }}
          transition={{ duration: 3.5 + (index % 3), repeat: Infinity, ease: 'easeInOut', delay: flyDelay + delay + 0.8 }}
          style={{ display: 'inline-block' }}
        >
          {text}
        </motion.span>
      ) : pulse ? (
        <motion.span
          animate={{ opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 3.5 + (index % 3), repeat: Infinity, ease: 'easeInOut', delay: flyDelay + delay + 0.8 }}
          style={{ display: 'inline-block' }}
        >
          {text}
        </motion.span>
      ) : text}
    </motion.div>
  )
}

function BackgroundDoodles({ entered }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden>
      <SvgFilters />
      {DOODLES.map((d, i) => <DoodleIcon key={i} doodle={d} index={i} entered={entered} />)}
      {TEXT_DOODLES.map((d, i) => <TextDoodle key={i} doodle={d} index={i} entered={entered} />)}
    </div>
  )
}

// ── Marker underline ──────────────────────────────────────────────────────────
function MarkerUnderline({ color = '#e85d04' }) {
  return (
    <svg
      viewBox="0 0 220 14"
      fill="none"
      className="w-full max-w-[220px]"
      style={{ marginTop: -6, filter: 'url(#hand-drawn)' }}
      aria-hidden
    >
      <path d="M4 8 C30 4, 70 11, 110 7 C150 3, 190 10, 216 7"
        stroke={color} strokeWidth="5" strokeLinecap="round" opacity="0.85"/>
      <path d="M8 11 C40 8, 80 13, 120 10 C160 7, 196 12, 214 10"
        stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.4"/>
    </svg>
  )
}

// ── Torn receipt behind the vending machine ───────────────────────────────────
function TornReceipt() {
  const lines = [
    '✦ PEACH RIOT™ ✦',
    '─────────────',
    'ORDER #0047',
    'date: today',
    '─────────────',
    '1x blind box',
    '1x mystery fig',
    '1x main character',
    '  energy',
    '─────────────',
    'TOTAL: ur heart',
    '─────────────',
    'no refunds.',
    'no regrets.',
    '─────────────',
    'collect em all!!',
    '♥ have fun ♥',
  ]

  return (
    <motion.div
      className="absolute z-0 select-none cursor-default"
      style={{ right: -52, top: 40, rotate: '6deg', originX: 0 }}
      initial={false}
      animate={{ rotate: [6, 7.5, 5.5, 6.5, 6], y: [0, -2, 2, -1, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      whileHover={{
        x: 44,
        rotate: 2,
        y: -4,
        transition: { type: 'spring', stiffness: 200, damping: 12 },
      }}
    >
      <div style={{
        width: 130,
        background: '#faf6ec',
        border: '1px solid rgba(0,0,0,0.10)',
        clipPath: 'polygon(5% 0%, 20% 3%, 40% 0%, 60% 4%, 80% 1%, 95% 3%, 100% 0%, 100% 100%, 90% 97%, 70% 100%, 50% 96%, 30% 100%, 12% 97%, 0% 100%)',
        boxShadow: '2px 2px 0 rgba(0,0,0,0.18), 4px 4px 0 rgba(0,0,0,0.09)',
        paddingTop: 28, paddingBottom: 36, paddingLeft: 10, paddingRight: 8,
      }}>
        {lines.map((line, i) => (
          <div key={i} className="font-hand text-xs text-zinc-700 leading-snug"
            style={{ opacity: 0.7 + (i % 3) * 0.1, letterSpacing: '0.03em' }}>
            {line}
          </div>
        ))}
      </div>
    </motion.div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────

// ── Coin insert sound ─────────────────────────────────────────────────────────
function playCoinInsert() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const t   = ctx.currentTime

    // Metallic clink — two quick sine tones like a coin dropping into a slot
    ;[[1200, 0, 0.08], [900, 0.06, 0.14]].forEach(([freq, start, end]) => {
      const osc  = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, t + start)
      osc.frequency.exponentialRampToValueAtTime(freq * 0.7, t + end)
      gain.gain.setValueAtTime(0.35, t + start)
      gain.gain.exponentialRampToValueAtTime(0.001, t + end + 0.06)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t + start)
      osc.stop(t + end + 0.08)
    })

    // Subtle mechanical thud underneath
    const thudLen  = Math.floor(ctx.sampleRate * 0.05)
    const thudBuf  = ctx.createBuffer(1, thudLen, ctx.sampleRate)
    const thudData = thudBuf.getChannelData(0)
    for (let i = 0; i < thudLen; i++) {
      thudData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / thudLen, 4)
    }
    const thudSrc  = ctx.createBufferSource()
    const thudLp   = ctx.createBiquadFilter()
    const thudGain = ctx.createGain()
    thudSrc.buffer = thudBuf
    thudLp.type    = 'lowpass'
    thudLp.frequency.value = 400
    thudGain.gain.setValueAtTime(0.5, t + 0.06)
    thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
    thudSrc.connect(thudLp)
    thudLp.connect(thudGain)
    thudGain.connect(ctx.destination)
    thudSrc.start(t + 0.06)
  } catch (e) {}
}

// ── Magical shimmer sound (plays at ~800ms when box reaches center) ───────────
function playMagicalShimmer() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const t   = ctx.currentTime

    // Rising sparkle arpegio: C5 E5 G5 B5 D6
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66]
    notes.forEach((freq, i) => {
      const osc  = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, t)
      const start = t + i * 0.07
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(0.22, start + 0.04)
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.5)
    })

    // Shimmer layer — fast detuned harmonics
    ;[1047, 1319, 2093].forEach((freq, i) => {
      const osc  = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, t)
      const start = t + 0.25 + i * 0.04
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(0.10, start + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.55)
    })
  } catch (e) {}
}

// ── Cha-ching cash register sound via Web Audio ───────────────────────────────
function playSlapSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const t   = ctx.currentTime

    // ── Layer 1: mechanical clunk (short low thud — drawer slamming open) ──
    const clunkLen  = Math.floor(ctx.sampleRate * 0.04)
    const clunkBuf  = ctx.createBuffer(1, clunkLen, ctx.sampleRate)
    const clunkData = clunkBuf.getChannelData(0)
    for (let i = 0; i < clunkLen; i++) {
      clunkData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / clunkLen, 3)
    }
    const clunkSrc  = ctx.createBufferSource()
    const clunkLp   = ctx.createBiquadFilter()
    const clunkGain = ctx.createGain()
    clunkSrc.buffer       = clunkBuf
    clunkLp.type          = 'lowpass'
    clunkLp.frequency.value = 600
    clunkGain.gain.setValueAtTime(1.6, t)
    clunkGain.gain.exponentialRampToValueAtTime(0.001, t + 0.045)
    clunkSrc.connect(clunkLp)
    clunkLp.connect(clunkGain)
    clunkGain.connect(ctx.destination)
    clunkSrc.start(t)

    // ── Layer 2: bright bell "ching" — triangle wave, high pitch, long ring ──
    const bellOsc  = ctx.createOscillator()
    const bellGain = ctx.createGain()
    bellOsc.type = 'triangle'
    bellOsc.frequency.setValueAtTime(2800, t + 0.02)
    bellGain.gain.setValueAtTime(0, t + 0.02)
    bellGain.gain.linearRampToValueAtTime(0.55, t + 0.035)
    bellGain.gain.exponentialRampToValueAtTime(0.001, t + 0.55)
    bellOsc.connect(bellGain)
    bellGain.connect(ctx.destination)
    bellOsc.start(t + 0.02)
    bellOsc.stop(t + 0.6)

    // ── Layer 3: second harmonic — slightly detuned for richness ──
    const bell2Osc  = ctx.createOscillator()
    const bell2Gain = ctx.createGain()
    bell2Osc.type = 'sine'
    bell2Osc.frequency.setValueAtTime(4200, t + 0.02)
    bell2Gain.gain.setValueAtTime(0, t + 0.02)
    bell2Gain.gain.linearRampToValueAtTime(0.25, t + 0.04)
    bell2Gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38)
    bell2Osc.connect(bell2Gain)
    bell2Gain.connect(ctx.destination)
    bell2Osc.start(t + 0.02)
    bell2Osc.stop(t + 0.42)

    // ── Layer 4: coin rattle noise (short burst of highpass noise after the ding) ──
    const rattleLen  = Math.floor(ctx.sampleRate * 0.08)
    const rattleBuf  = ctx.createBuffer(1, rattleLen, ctx.sampleRate)
    const rattleData = rattleBuf.getChannelData(0)
    for (let i = 0; i < rattleLen; i++) {
      rattleData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / rattleLen, 2) * (Math.random() > 0.6 ? 1 : 0.2)
    }
    const rattleSrc  = ctx.createBufferSource()
    const rattleHp   = ctx.createBiquadFilter()
    const rattleGain = ctx.createGain()
    rattleSrc.buffer      = rattleBuf
    rattleHp.type         = 'highpass'
    rattleHp.frequency.value = 3500
    rattleGain.gain.setValueAtTime(0.4, t + 0.03)
    rattleGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
    rattleSrc.connect(rattleHp)
    rattleHp.connect(rattleGain)
    rattleGain.connect(ctx.destination)
    rattleSrc.start(t + 0.03)
  } catch (e) {}
}

// ── CollectionSheet ───────────────────────────────────────────────────────────
const WASHI_COLORS = ['#c8f542','#f9b4d4','#a8d8f0','#fbbf24','#c4b5fd','#fb923c']

// Sticker design per series
const SERIES_STICKER = {
  'Industrial Lab': { emoji: '⚙️', bg: '#c8f542', color: '#1a2e00', label: 'KEPT!' },
  'À La Mode':      { emoji: '🥐', bg: '#f9b4d4', color: '#4a0020', label: 'KEPT!' },
  'Winter Break':   { emoji: '❄️', bg: '#a8d8f0', color: '#002040', label: 'KEPT!' },
}

// Deterministic rotation per toy ID so it never changes on re-render
function getStickerRotation(id) {
  const hash = id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return ((hash % 31) - 15) // -15 to +15 degrees
}

function CollectedSticker({ toy }) {
  const config = SERIES_STICKER[toy.series] ?? SERIES_STICKER['Industrial Lab']
  const rotation = getStickerRotation(toy.id)
  const hash = toy.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const side = hash % 2 === 0 ? { top: -10, left: -10 } : { top: -10, right: -10 }

  // Fly in from off-screen: start far away, arc in, slam down with squish
  const fromX = hash % 2 === 0 ? -120 : 120
  const fromY = -140

  return (
    <motion.div
      className="absolute pointer-events-none z-20"
      style={{ ...side }}
      initial={{ x: fromX, y: fromY, scale: 0.4, rotate: rotation + (hash % 2 === 0 ? -45 : 45), opacity: 0 }}
      animate={[
        // 1. streak in fast
        { x: fromX * 0.2, y: fromY * 0.2, scale: 1.3, rotate: rotation + (hash % 2 === 0 ? -10 : 10), opacity: 1,
          transition: { duration: 0.22, ease: [0.2, 0, 0.4, 1] } },
        // 2. slam onto photo — squish down
        { x: 0, y: 0, scale: [1.3, 0.85, 1.15], rotate: rotation,
          transition: { duration: 0.28, ease: [0.1, 0.8, 0.3, 1] } },
        // 3. settle with a tiny wobble
        { x: 0, y: 0, scale: 1, rotate: rotation,
          transition: { type: 'spring', stiffness: 500, damping: 12 } },
      ]}
    >
      <div
        className="flex flex-col items-center justify-center"
        style={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          background: `radial-gradient(circle at 35% 35%, ${config.bg}, ${config.bg}cc)`,
          border: '2px solid rgba(255,255,255,0.9)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.5)',
        }}
      >
        <span style={{ fontSize: 20, lineHeight: 1 }}>{config.emoji}</span>
        <span className="font-marker" style={{ fontSize: 8, color: config.color, letterSpacing: '0.04em', marginTop: 1 }}>
          {config.label}
        </span>
      </div>
    </motion.div>
  )
}

function WashiTapeCorner({ color }) {
  return (
    <motion.div
      className="absolute -top-3 left-1/2 -translate-x-1/2 z-10"
      initial={{ scale: 0, rotate: -20 }}
      animate={{ scale: 1, rotate: -8 }}
      transition={{ type: 'spring', stiffness: 500, damping: 14 }}
      style={{
        width: 36, height: 14,
        background: color,
        opacity: 0.88,
        backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.3) 0px, rgba(255,255,255,0.3) 1px, transparent 1px, transparent 6px)',
        borderTop: '1px solid rgba(0,0,0,0.1)',
        borderBottom: '1px solid rgba(0,0,0,0.1)',
        clipPath: 'polygon(4% 0%, 96% 2%, 100% 100%, 0% 98%)',
        boxShadow: '1px 2px 0 rgba(0,0,0,0.15)',
      }}
    />
  )
}

function CollectionSheet({ keptToys }) {
  return (
    <div className="relative w-full max-w-2xl mx-auto mt-4 px-6 py-8" style={{ zIndex: 10 }}>
      <p className="font-marker text-lg text-zinc-700 mb-6 rotate-[-0.5deg]" style={{ letterSpacing: '0.05em' }}>
        my collection ✦ peach riot series 01
      </p>

      {/* 3×3 grid */}
      <div className="grid grid-cols-3 gap-6">
        {toyData.map((t, i) => {
          const kept = keptToys.find(k => k.id === t.id)
          return (
            <CollectionCard
              key={t.id}
              toy={t}
              kept={kept}
              washiColor={WASHI_COLORS[i % WASHI_COLORS.length]}
              toyIndex={i}
            />
          )
        })}
      </div>

      {/* Progress line */}
      <p className="font-hand text-base text-zinc-600 mt-6 text-right rotate-[0.5deg]">
        {keptToys.length} / {toyData.length} collected
      </p>
    </div>
  )
}

// ── Web Audio jingle synthesizer ─────────────────────────────────────────────
function playRareJingle() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    // Triumphant ascending fanfare: C4 E4 G4 C5 E5
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25]
    notes.forEach((freq, i) => {
      const osc  = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      const t = ctx.currentTime + i * 0.13
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.28, t + 0.04)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38)
      osc.start(t)
      osc.stop(t + 0.4)
    })
    // shimmer chord at the end
    ;[523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc  = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      const t = ctx.currentTime + 0.65 + i * 0.05
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.18, t + 0.06)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7)
      osc.start(t)
      osc.stop(t + 0.75)
    })
  } catch (e) { /* AudioContext blocked */ }
}

// ── RARE FIGURE stamp ─────────────────────────────────────────────────────────
function ChaseFigureStamp() {
  return (
    <motion.div
      className="fixed inset-0 pointer-events-none z-[75] flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      transition={{ duration: 1.8, times: [0, 0.1, 0.75, 1] }}
    >
      <motion.div
        className="relative select-none"
        initial={{ scale: 2.5, rotate: -12, opacity: 0 }}
        animate={{ scale: [2.5, 1.2, 1.0, 1.2], rotate: [-12, 2, -1, 0], opacity: [0, 1, 1, 1] }}
        transition={{ duration: 0.45, times: [0, 0.5, 0.75, 1], ease: [0.2, 0, 0, 1] }}
      >
        {/* stamp body */}
        <div
          className="font-marker text-center leading-none px-8 py-4"
          style={{
            fontSize: 'clamp(2.5rem, 8vw, 5rem)',
            color: '#dc2626',
            border: '6px solid #dc2626',
            borderRadius: 8,
            opacity: 0.92,
            textShadow: '2px 2px 0 rgba(220,38,38,0.3)',
            boxShadow: 'inset 0 0 0 3px rgba(220,38,38,0.15), 4px 4px 0 rgba(220,38,38,0.25)',
            transform: 'rotate(-4deg)',
            // stamp ink bleed
            filter: 'url(#hand-drawn-lg)',
          }}
        >
          RARE<br />FIGURE
        </div>
        {/* corner stars */}
        {['top-0 left-0 -translate-x-1/2 -translate-y-1/2',
          'top-0 right-0 translate-x-1/2 -translate-y-1/2',
          'bottom-0 left-0 -translate-x-1/2 translate-y-1/2',
          'bottom-0 right-0 translate-x-1/2 translate-y-1/2'].map((cls, i) => (
          <span key={i} className={`absolute ${cls} text-2xl`} style={{ color: '#fbbf24' }}>★</span>
        ))}
      </motion.div>
    </motion.div>
  )
}

// ── Golden foil confetti ──────────────────────────────────────────────────────
function fireGoldenConfetti() {
  const gold = ['#fbbf24', '#f59e0b', '#fcd34d', '#d97706', '#fef08a', '#ffffff']
  const fire = (opts) => confetti({
    particleCount: 80, spread: 100, startVelocity: 55,
    colors: gold, shapes: ['square', 'circle'],
    origin: { y: 0.5 }, ...opts,
  })
  fire({ origin: { x: 0.5, y: 0.5 } })
  setTimeout(() => fire({ origin: { x: 0.2, y: 0.45 }, angle: 70  }), 120)
  setTimeout(() => fire({ origin: { x: 0.8, y: 0.45 }, angle: 110 }), 240)
  setTimeout(() => fire({ particleCount: 120, spread: 160, startVelocity: 35, origin: { x: 0.5, y: 0.6 } }), 400)
}

// ── Theme Party overlays ──────────────────────────────────────────────────────

// CRT glitch for Industrial Lab
function CrtGlitch() {
  return (
    <motion.div
      className="fixed inset-0 pointer-events-none z-[70]"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 0.6, 1, 0.3, 0.8, 0] }}
      transition={{ duration: 1.0, times: [0, 0.1, 0.3, 0.5, 0.7, 0.85, 1] }}
    >
      {/* scanlines */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,255,80,0.04) 3px, rgba(0,255,80,0.04) 4px)',
        mixBlendMode: 'screen',
      }} />
      {/* horizontal glitch bars */}
      {[15, 38, 62, 80].map((top, i) => (
        <motion.div
          key={i}
          style={{ position: 'absolute', left: 0, right: 0, top: `${top}%`, height: 3 + (i % 3) * 4 }}
          animate={{ x: [0, -18, 24, -8, 0], opacity: [0, 1, 0.7, 1, 0] }}
          transition={{ duration: 0.9, delay: i * 0.08, times: [0, 0.2, 0.5, 0.75, 1] }}
          className="bg-lime-400/40"
        />
      ))}
      {/* green tint flash */}
      <motion.div
        className="absolute inset-0"
        style={{ background: 'rgba(0,255,80,0.06)', mixBlendMode: 'screen' }}
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 0.9 }}
      />
    </motion.div>
  )
}

// Desserts raining down for À La Mode
function MacaronFloat() {
  const desserts = ['🍰','🧁','🥐','🍩','🍪','🎂','🍫','🍬','🍰','🧁','🍩','🥐','🍪','🎂']
  return (
    <>
      {desserts.map((emoji, i) => {
        const left  = 5 + (i / desserts.length) * 90
        const delay = i * 0.08
        const duration = 1.1 + (i % 4) * 0.15
        const rotate = -20 + (i % 7) * 10
        return (
          <motion.div
            key={i}
            className="fixed pointer-events-none z-[70] select-none"
            style={{ left: `${left}%`, top: 0, fontSize: 28 + (i % 3) * 8 }}
            initial={{ y: -60, opacity: 0, rotate: rotate }}
            animate={{ y: window.innerHeight + 60, opacity: [0, 1, 1, 0], rotate: rotate + 30 }}
            transition={{ duration, delay, ease: 'easeIn', times: [0, 0.1, 0.85, 1] }}
          >
            {emoji}
          </motion.div>
        )
      })}
    </>
  )
}

// Frost edge blur for Winter Break
function FrostEdge() {
  return (
    <motion.div
      className="fixed inset-0 pointer-events-none z-[70]"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      transition={{ duration: 1.4, times: [0, 0.15, 0.7, 1] }}
      style={{
        background: 'radial-gradient(ellipse at center, transparent 40%, rgba(186,230,253,0.55) 75%, rgba(224,242,254,0.85) 100%)',
        backdropFilter: 'blur(2px)',
        WebkitBackdropFilter: 'blur(2px)',
      }}
    />
  )
}

// "New Sticker Collected!" toast
function StickerToast({ series, onDone }) {
  const config = {
    'Industrial Lab': { emoji: '⚙️', label: 'Rusted Gear',     bg: '#c8f542', text: '#1a2e00' },
    'À La Mode':      { emoji: '🥐', label: 'Strawberry Macaron', bg: '#f9b4d4', text: '#4a0020' },
    'Winter Break':   { emoji: '❄️', label: 'Frost Flake',      bg: '#a8d8f0', text: '#002040' },
  }
  const c = config[series] ?? config['Industrial Lab']
  return (
    <motion.div
      className="fixed top-6 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-3 px-6 py-3 font-hand font-bold text-lg shadow-rough select-none"
      style={{
        background: c.bg, color: c.text,
        border: '2.5px solid #1c1008',
        outline: '3px solid #fff', outlineOffset: 2,
        borderRadius: 4,
        clipPath: 'polygon(1% 0%, 99% 2%, 100% 98%, 98% 100%, 0% 99%, 2% 1%)',
      }}
      initial={{ y: -80, opacity: 0, rotate: -2 }}
      animate={{ y: 0,   opacity: 1, rotate: -1 }}
      exit={{    y: -80, opacity: 0, rotate:  2 }}
      transition={{ type: 'spring', stiffness: 380, damping: 18 }}
      onAnimationComplete={onDone}
    >
      <span className="text-2xl">{c.emoji}</span>
      <span>New Sticker Collected! <span style={{ fontFamily: "'Permanent Marker', cursive" }}>{c.label}</span></span>
      <span className="text-2xl">{c.emoji}</span>
    </motion.div>
  )
}

// ── Thematic full-screen transition wipes ────────────────────────────────────

function TransitionIndustrial() {
  const items = [
    { e: '⚙️', top: '10%', delay: 0    },
    { e: '🔧', top: '26%', delay: 0.07 },
    { e: '⚡', top: '42%', delay: 0.03 },
    { e: '🔩', top: '58%', delay: 0.10 },
    { e: '🛢️', top: '74%', delay: 0.05 },
    { e: '⚙️', top: '18%', delay: 0.13 },
    { e: '💡', top: '50%', delay: 0.08 },
    { e: '🔧', top: '34%', delay: 0.16 },
  ]
  return (
    <>
      {/* neon-lime colour wipe */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: [0, 1, 1, 0] }}
        style={{ background: 'linear-gradient(135deg, #c8f542, #d4ff58, #b3e832)', transformOrigin: 'left center' }}
        transition={{ duration: 0.85, times: [0, 0.4, 0.6, 1], ease: 'easeInOut' }}
      />
      {/* emojis drift across */}
      {items.map((item, i) => (
        <motion.span
          key={i}
          className="absolute text-5xl pointer-events-none select-none"
          style={{ top: item.top, fontSize: 40 }}
          initial={{ x: -80, opacity: 0 }}
          animate={{ x: window.innerWidth + 80, opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.8, delay: item.delay, ease: 'easeInOut' }}
        >
          {item.e}
        </motion.span>
      ))}
    </>
  )
}

function TransitionAlaMode() {
  const items = [
    { e: '🥐', top: '12%', delay: 0    },
    { e: '🎂', top: '28%', delay: 0.06 },
    { e: '🍰', top: '44%', delay: 0.03 },
    { e: '🧁', top: '60%', delay: 0.09 },
    { e: '🍩', top: '76%', delay: 0.05 },
    { e: '✨', top: '20%', delay: 0.12 },
    { e: '🥐', top: '55%', delay: 0.15 },
    { e: '🎀', top: '38%', delay: 0.08 },
  ]
  return (
    <>
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(135deg, #fce7f3, #f9b4d4, #fbcfe8)' }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: [0, 1, 1, 0] }}
        style={{ background: 'linear-gradient(135deg, #fce7f3, #f9b4d4, #fbcfe8)', transformOrigin: 'left center' }}
        transition={{ duration: 0.8, times: [0, 0.4, 0.6, 1], ease: 'easeInOut' }}
      />
      {items.map((item, i) => (
        <motion.span
          key={i}
          className="absolute text-5xl pointer-events-none select-none"
          style={{ top: item.top, fontSize: 40 }}
          initial={{ x: -80, opacity: 0 }}
          animate={{ x: window.innerWidth + 80, opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.75, delay: item.delay, ease: 'easeInOut' }}
        >
          {item.e}
        </motion.span>
      ))}
    </>
  )
}

function TransitionWinter() {
  const flakes = ['❄','❅','❆','✦','❄','❅','❆','✦','❄','❅','❆','✦','❄','❅','❆','✦']
  return (
    <>
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, #e0f2fe, #bae6fd, #e0f2fe)', transformOrigin: 'top center' }}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: [0, 1, 1, 0] }}
        transition={{ duration: 0.8, times: [0, 0.38, 0.62, 1], ease: 'easeInOut' }}
      />
      {flakes.map((f, i) => (
        <motion.span
          key={i}
          className="absolute font-hand text-sky-400 pointer-events-none select-none"
          style={{ left: `${(i / flakes.length) * 100}%`, top: 0, fontSize: 20 + (i % 3) * 8 }}
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: window.innerHeight + 40, opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.9, delay: i * 0.04, ease: 'linear' }}
        >
          {f}
        </motion.span>
      ))}
    </>
  )
}

const TRANSITIONS = {
  'Industrial Lab': TransitionIndustrial,
  'À La Mode':      TransitionAlaMode,
  'Winter Break':   TransitionWinter,
}

function ThemeTransition({ series }) {
  const Wipe = TRANSITIONS[series]
  if (!Wipe) return null
  return (
    <div className="fixed inset-0 z-[60] overflow-hidden pointer-events-none" aria-hidden>
      <Wipe />
    </div>
  )
}

// ── Particle burst — doodle symbols shot from machine on reveal ───────────────
const BURST_SYMBOLS = ['★', '♥', '↯', '✦', '•', '✿', '⚡']
const BURST_COLORS  = ['#f59e0b', '#f472b6', '#84cc16', '#60a5fa', '#e85d04', '#c4b5fd', '#fb923c']

function ParticleBurst({ onDone }) {
  const count   = 18
  const particles = Array.from({ length: count }, (_, i) => {
    const angle  = (i / count) * 360
    const dist   = 120 + Math.random() * 100
    const rad    = (angle * Math.PI) / 180
    return {
      x:      Math.cos(rad) * dist,
      y:      Math.sin(rad) * dist,
      rotate: Math.random() * 720 - 360,
      symbol: BURST_SYMBOLS[i % BURST_SYMBOLS.length],
      color:  BURST_COLORS[i % BURST_COLORS.length],
      size:   14 + Math.random() * 14,
      delay:  Math.random() * 0.08,
    }
  })

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-30" aria-hidden>
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className="absolute font-marker select-none"
          style={{ color: p.color, fontSize: p.size, lineHeight: 1 }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: 1.2, rotate: p.rotate }}
          transition={{ duration: 0.65 + p.delay, ease: [0.2, 0.8, 0.4, 1], delay: p.delay }}
          onAnimationComplete={i === 0 ? onDone : undefined}
        >
          {p.symbol}
        </motion.span>
      ))}
    </div>
  )
}

// ── Theme transition sounds ───────────────────────────────────────────────────
function playWindSnow() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const t   = ctx.currentTime

    // Rushing wind — filtered noise that swells and fades
    const len  = Math.floor(ctx.sampleRate * 1.2)
    const buf  = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
    const src  = ctx.createBufferSource()
    const bp   = ctx.createBiquadFilter()
    const gain = ctx.createGain()
    src.buffer      = buf
    bp.type         = 'bandpass'
    bp.frequency.value = 900
    bp.Q.value      = 0.4
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(0.5, t + 0.3)
    gain.gain.linearRampToValueAtTime(0.3, t + 0.8)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.2)
    src.connect(bp); bp.connect(gain); gain.connect(ctx.destination)
    src.start(t)

    // High whistle — sine that wobbles like wind through branches
    const osc  = ctx.createOscillator()
    const og   = ctx.createGain()
    osc.type   = 'sine'
    osc.frequency.setValueAtTime(880, t)
    osc.frequency.linearRampToValueAtTime(720, t + 0.4)
    osc.frequency.linearRampToValueAtTime(840, t + 0.8)
    osc.frequency.linearRampToValueAtTime(680, t + 1.1)
    og.gain.setValueAtTime(0, t)
    og.gain.linearRampToValueAtTime(0.12, t + 0.2)
    og.gain.exponentialRampToValueAtTime(0.001, t + 1.1)
    osc.connect(og); og.connect(ctx.destination)
    osc.start(t); osc.stop(t + 1.2)
  } catch (e) {}
}

function playBirdsChirping() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const t   = ctx.currentTime

    // Three quick bird chirps — rapid freq sweeps on sine waves
    const chirps = [
      { start: 0,    freqs: [2400, 2800, 2400], dur: 0.12 },
      { start: 0.18, freqs: [2600, 3000, 2600], dur: 0.12 },
      { start: 0.38, freqs: [2200, 2700, 2100], dur: 0.15 },
      { start: 0.55, freqs: [2500, 3100, 2500], dur: 0.12 },
      { start: 0.72, freqs: [2300, 2800, 2200], dur: 0.14 },
    ]
    chirps.forEach(({ start, freqs, dur }) => {
      const osc  = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freqs[0], t + start)
      osc.frequency.linearRampToValueAtTime(freqs[1], t + start + dur * 0.5)
      osc.frequency.linearRampToValueAtTime(freqs[2], t + start + dur)
      gain.gain.setValueAtTime(0, t + start)
      gain.gain.linearRampToValueAtTime(0.18, t + start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, t + start + dur + 0.04)
      osc.connect(gain); gain.connect(ctx.destination)
      osc.start(t + start); osc.stop(t + start + dur + 0.05)
    })
  } catch (e) {}
}

function playGuitarStrum() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const t   = ctx.currentTime

    // E major chord — strum 6 strings with slight delay between each
    const strings = [82.41, 110.00, 164.81, 220.00, 277.18, 329.63] // E2 A2 E3 A3 C#4 E4
    strings.forEach((freq, i) => {
      const delay = i * 0.028
      // Karplus-Strong-ish: noise burst filtered to resonant freq
      const noiseLen = Math.floor(ctx.sampleRate * 0.04)
      const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate)
      const nd       = noiseBuf.getChannelData(0)
      for (let j = 0; j < noiseLen; j++) nd[j] = Math.random() * 2 - 1
      const nSrc  = ctx.createBufferSource()
      const lp    = ctx.createBiquadFilter()
      const gain  = ctx.createGain()
      nSrc.buffer        = noiseBuf
      lp.type            = 'lowpass'
      lp.frequency.value = freq * 6
      gain.gain.setValueAtTime(0.28, t + delay)
      gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.9)
      nSrc.connect(lp); lp.connect(gain); gain.connect(ctx.destination)
      nSrc.start(t + delay)

      // Sine tone for sustain
      const osc  = ctx.createOscillator()
      const og   = ctx.createGain()
      osc.type   = 'triangle'
      osc.frequency.value = freq
      og.gain.setValueAtTime(0.14, t + delay + 0.02)
      og.gain.exponentialRampToValueAtTime(0.001, t + delay + 1.0)
      osc.connect(og); og.connect(ctx.destination)
      osc.start(t + delay + 0.02); osc.stop(t + delay + 1.1)
    })
  } catch (e) {}
}

const THEME_SOUNDS = {
  'Industrial Lab': playGuitarStrum,
  'À La Mode':      playBirdsChirping,
  'Winter Break':   playWindSnow,
}

export default function App() {
  const [hasEntered, setHasEntered] = useState(false)
  const [activeSeries, setActiveSeries] = useState(SERIES.LAB)
  const [revealedToy, setRevealedToy]   = useState(null)
  const [isShaking,    setIsShaking]    = useState(false)
  const [showBurst,    setShowBurst]    = useState(false)
  const [rareFlash,    setRareFlash]    = useState(false)
  const [pendingToy,   setPendingToy]   = useState(null)
  const [transition,   setTransition]   = useState(null)
  const [partyOverlay, setPartyOverlay] = useState(null)
  const [showToast,    setShowToast]    = useState(false)
  const [appShake,     setAppShake]     = useState(false)
  const [showStamp,    setShowStamp]    = useState(false)
  const [keptToys,     setKeptToys]     = useState([])

  const triggerThemeParty = useCallback((isRareToy = false) => {
    const fire = (opts) => confetti({ particleCount: 60, spread: 80, startVelocity: 45, origin: { y: 0.55 }, ...opts })

    if (isRareToy) {
      // ── Rare upgrade: golden foil confetti + screen shake + stamp + jingle ──
      fireGoldenConfetti()
      playRareJingle()
      setAppShake(true)
      setTimeout(() => setAppShake(false), 600)
      setTimeout(() => setShowStamp(true), 200)
      setTimeout(() => setShowStamp(false), 2200)
    } else {
      if (activeSeries === 'Industrial Lab') {
        fire({ colors: ['#c0c0c0', '#a0a0a0', '#c8f542', '#00ffe7'], shapes: ['square'] })
        setTimeout(() => fire({ colors: ['#c8f542', '#c0c0c0'], shapes: ['circle'], origin: { x: 0.3, y: 0.55 } }), 150)
        setTimeout(() => fire({ colors: ['#00ffe7', '#a0a0a0'], shapes: ['square'], origin: { x: 0.7, y: 0.55 } }), 300)
        setPartyOverlay('industrial')
      } else if (activeSeries === 'À La Mode') {
        fire({ colors: ['#f9b4d4', '#fce7f3', '#fbcfe8', '#fff0f5'], shapes: ['circle'] })
        setTimeout(() => fire({ colors: ['#f9b4d4', '#c4b5fd'], shapes: ['circle'], origin: { x: 0.25, y: 0.5 } }), 200)
        setTimeout(() => fire({ colors: ['#fce7f3', '#f9b4d4'], shapes: ['circle'], origin: { x: 0.75, y: 0.5 } }), 350)
        setPartyOverlay('alaMode')
      } else if (activeSeries === 'Winter Break') {
        fire({ colors: ['#ffffff', '#e0f2fe', '#bae6fd', '#7dd3fc'], shapes: ['circle'], gravity: 0.4 })
        setTimeout(() => fire({ colors: ['#ffffff', '#bae6fd'], shapes: ['circle'], gravity: 0.3, origin: { x: 0.2, y: 0.4 } }), 150)
        setTimeout(() => fire({ colors: ['#e0f2fe', '#ffffff'], shapes: ['circle'], gravity: 0.35, origin: { x: 0.8, y: 0.4 } }), 300)
        setPartyOverlay('winter')
      }
    }

    setTimeout(() => setShowToast(true), isRareToy ? 800 : 600)
    setTimeout(() => { setPartyOverlay(null); setShowToast(false) }, 3200)
  }, [activeSeries])

  function handleDispense() {
    if (isShaking) return           // debounce
    const toy = pickToy(activeSeries, keptToys)

    // 1. Coin insert sound immediately
    playCoinInsert()

    // 2. Jitter the machine for 500ms
    setIsShaking(true)
    setTimeout(() => setIsShaking(false), 500)

    // 3. Magical shimmer when box reaches center (~800ms)
    setTimeout(() => playMagicalShimmer(), 800)

    if (toy.rarity === 'Rare') {
      // 4a. Flash gold + open modal after 800ms Spline delay
      setTimeout(() => {
        setRareFlash(true)
        setPendingToy(toy)
        setTimeout(() => setRareFlash(false), 600)
        setTimeout(() => {
          setShowBurst(true)
          setRevealedToy(toy)
          setPendingToy(null)
        }, 700)
      }, 800)
    } else {
      // 4b. Burst + open modal after 800ms Spline delay
      setTimeout(() => {
        setShowBurst(true)
        setRevealedToy(toy)
      }, 800)
    }
  }

  return (
    <>
    <AnimatePresence>
      {!hasEntered && <LandingIntro key="intro" onEnter={() => setHasEntered(true)} />}
    </AnimatePresence>
    <motion.div
      className="relative min-h-screen flex flex-col items-center pl-28 pr-8 py-14 gap-12 z-10"
      animate={appShake ? {
        x: [0, -12, 10, -8, 7, -5, 4, -2, 0],
        y: [0,   6, -5,  4,-3,  2,-1,  1, 0],
      } : { x: 0, y: 0 }}
      transition={{ duration: 0.55, ease: 'easeInOut' }}
    >

      {/* ── Rare gold page flash ── */}
      <AnimatePresence>
        {rareFlash && (
          <motion.div
            className="fixed inset-0 pointer-events-none z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.55, 0] }}
            transition={{ duration: 0.55, times: [0, 0.3, 1] }}
            style={{ background: 'radial-gradient(ellipse at center, #fde68a 0%, #fbbf24 40%, transparent 75%)' }}
          />
        )}
      </AnimatePresence>

      {/* ── Theme party overlays ── */}
      <AnimatePresence>
        {partyOverlay === 'industrial' && <CrtGlitch key="glitch" />}
        {partyOverlay === 'alaMode'    && <MacaronFloat key="macaron" />}
        {partyOverlay === 'winter'     && <FrostEdge key="frost" />}
      </AnimatePresence>

      {/* ── Sticker collected toast ── */}
      <AnimatePresence>
        {showToast && (
          <StickerToast key="toast" series={activeSeries} onDone={() => {}} />
        )}
      </AnimatePresence>

      <BackgroundDoodles entered={hasEntered} />

      {/* ── Title sticker — fixed top-left ── */}
      <motion.div
        className="fixed top-6 left-6 z-20 select-none"
        initial={{ opacity: 0, scale: 0.5, rotate: -10, x: -40 }}
        animate={hasEntered
          ? isShaking
            ? { opacity: 1, scale: 1, rotate: ['-4deg', '6deg', '-5deg', '4deg', '-3deg', '2deg', '-4deg'], x: [-4, 5, -4, 3, -2, 1, 0], y: [3, -4, 3, -2, 2, -1, 0] }
            : { opacity: 1, scale: 1, rotate: '-4deg', x: 0, y: 0 }
          : { opacity: 0, scale: 0.5, rotate: -10, x: -40 }
        }
        transition={isShaking
          ? { duration: 0.5, ease: 'linear' }
          : { type: 'spring', stiffness: 320, damping: 14, delay: 0.2 }
        }
        style={{ transformOrigin: 'center center' }}
      >
        <div style={{
          background: '#e85d04',
          border: '3px solid #1c1008',
          outline: '5px solid #fff',
          outlineOffset: 2,
          boxShadow: '4px 4px 0 rgba(0,0,0,0.25), 8px 8px 0 rgba(0,0,0,0.10)',
          borderRadius: 6,
          padding: '6px 18px 8px',
          clipPath: 'polygon(1% 0%, 99% 2%, 100% 97%, 98% 100%, 1% 99%, 0% 2%)',
        }}>
          <h1
            className="font-hand font-bold leading-none"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#fff9f0', whiteSpace: 'nowrap' }}
          >
            Riot Rad
          </h1>
          <p className="font-hand text-sm leading-none mt-0.5" style={{ color: 'rgba(255,249,240,0.75)', letterSpacing: '0.06em' }}>
            blind-box · series 01
          </p>
        </div>
      </motion.div>

      {/* ── Wordmark ── */}
      <header className="relative z-10 flex flex-col items-center gap-2 text-center">
        <motion.p
          className="font-hand font-bold text-xl text-zinc-700"
          style={{ letterSpacing: '0.22em', rotate: '-1.5deg' }}
          initial={{ opacity: 0, y: -40 }}
          animate={hasEntered ? { opacity: 1, y: 0 } : { opacity: 0, y: -40 }}
          transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.1 }}
        >
          ✦ limited edition ✦
        </motion.p>

        <motion.div
          className="relative"
          initial={{ opacity: 0, scale: 0.5, y: 60 }}
          animate={hasEntered ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.5, y: 60 }}
          transition={{ type: 'spring', stiffness: 320, damping: 14, delay: 0.2 }}
        >
          <h1
            className="font-hand font-bold leading-none"
            style={{ fontSize: 'clamp(5rem, 12vw, 9rem)', color: '#1c1008' }}
          >
            Peach{' '}
            <motion.span
              style={{
                display: 'inline-block',
                color: '#e85d04',
                WebkitTextStroke: '2px #1c1008',
                textShadow: '4px 4px 0 #fbbf24, 7px 7px 0 rgba(0,0,0,0.12)',
              }}
              initial={{ opacity: 0, x: 40, rotate: 8 }}
              animate={hasEntered ? { opacity: 1, x: 0, rotate: 0 } : { opacity: 0, x: 40, rotate: 8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.32 }}
            >
              Riot
            </motion.span>
          </h1>
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={hasEntered ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.5, ease: 'easeOut' }}
            style={{ transformOrigin: 'left center' }}
          >
            <MarkerUnderline color="#e85d04" />
          </motion.div>
        </motion.div>

        <motion.p
          className="font-marker text-xl text-zinc-800 mt-2"
          style={{ rotate: '1.2deg' }}
          initial={{ opacity: 0, y: 20 }}
          animate={hasEntered ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ delay: 0.42, type: 'spring', stiffness: 260, damping: 18 }}
        >
          blind-box designer toys · 9 figures · 3 series
        </motion.p>
      </header>

      {/* ── Theme transition wipe ── */}
      {transition && (
        <ThemeTransition key={transition.id} series={transition.series} id={transition.id} />
      )}

      {/* ── Vending machine + switcher ── */}
      <motion.div
        className="relative z-10 w-full max-w-3xl flex flex-col items-center gap-16 overflow-visible"
        initial={{ y: -340, opacity: 0, rotate: -8, scale: 0.7 }}
        animate={hasEntered ? { y: 0, opacity: 1, rotate: 0, scale: 1 } : { y: -340, opacity: 0, rotate: -8, scale: 0.7 }}
        transition={{ type: 'spring', stiffness: 160, damping: 18, delay: 0.15 }}
      >
        <ThemeSwitcher activeSeries={activeSeries} onSelect={(s) => {
          THEME_SOUNDS[s]?.()
          setActiveSeries(s)
          const id = Date.now()
          setTransition({ series: s, id })
          setTimeout(() => setTransition(t => t?.id === id ? null : t), 1100)
        }} />
        <TornReceipt />
        <VendingMachine
          activeSeries={activeSeries}
          onDispense={handleDispense}
          isShaking={isShaking}
          isRare={!!pendingToy}
        />
        {/* Particle burst origin: center of machine */}
        <AnimatePresence>
          {showBurst && (
            <ParticleBurst onDone={() => setShowBurst(false)} />
          )}
        </AnimatePresence>
      </motion.div>

      {/* ── Collection sheet ── */}
      <CollectionSheet keptToys={keptToys} />

      {/* ── Unboxing modal ── */}
      <AnimatePresence>
        {revealedToy && (
          <UnboxingModal
            key={revealedToy.id}
            toy={revealedToy}
            onKeep={(toy) => {
              playSlapSound()
              setKeptToys(prev => {
                if (prev.find(t => t.id === toy.id)) return prev
                return [...prev, toy]
              })
              triggerThemeParty(toy.rarity === 'Rare')
            }}
            onClose={() => {
              setRevealedToy(null)
            }}
          />
        )}
      </AnimatePresence>

      {/* ── RARE FIGURE stamp (rare only) ── */}
      <AnimatePresence>
        {showStamp && <ChaseFigureStamp key="stamp" />}
      </AnimatePresence>

    </motion.div>
    </>
  )
}
