import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'

function fireIntroConfetti() {
  const colors = ['#e85d04', '#fbbf24', '#f9a8d4', '#c4b5fd', '#84cc16', '#ffffff', '#fb923c']
  const burst = (opts) => confetti({ particleCount: 100, spread: 130, startVelocity: 60, colors, shapes: ['square', 'circle'], ...opts })
  burst({ origin: { x: 0.5, y: 0.5 } })
  setTimeout(() => burst({ origin: { x: 0.3, y: 0.45 }, angle: 75,  particleCount: 70 }), 80)
  setTimeout(() => burst({ origin: { x: 0.7, y: 0.45 }, angle: 105, particleCount: 70 }), 160)
  setTimeout(() => burst({ origin: { x: 0.5, y: 0.6 }, spread: 180, startVelocity: 40, particleCount: 120 }), 300)
}

const FLOATERS = [
  { emoji: '🍑', size: 40, x: '8%',  y: '15%', delay: 0,    dur: 5.2 },
  { emoji: '✦',  size: 24, x: '18%', y: '68%', delay: 0.8,  dur: 4.1 },
  { emoji: '🍑', size: 28, x: '82%', y: '20%', delay: 0.3,  dur: 6.0 },
  { emoji: '★',  size: 20, x: '90%', y: '72%', delay: 1.1,  dur: 4.8 },
  { emoji: '🍑', size: 36, x: '72%', y: '80%', delay: 0.5,  dur: 5.5 },
  { emoji: '✦',  size: 18, x: '5%',  y: '80%', delay: 1.4,  dur: 3.9 },
  { emoji: '★',  size: 22, x: '55%', y: '8%',  delay: 0.6,  dur: 4.6 },
  { emoji: '🍑', size: 22, x: '30%', y: '85%', delay: 1.7,  dur: 5.1 },
]

function fadeAudio(audio, targetVol, duration) {
  const start = performance.now()
  const startVol = audio.volume
  function tick() {
    const progress = Math.min((performance.now() - start) / duration, 1)
    audio.volume = startVol + (targetVol - startVol) * progress
    if (progress < 1) requestAnimationFrame(tick)
    else if (targetVol === 0) audio.pause()
  }
  requestAnimationFrame(tick)
}

// ── Torn paper pieces — 6 panels that cover the screen and fly apart ──────────
// Each panel covers one region using clipPath, then flies off in its direction
const TEAR_PANELS = [
  // top-left
  {
    clip: 'polygon(0% 0%, 55% 0%, 52% 8%, 46% 4%, 38% 10%, 28% 5%, 16% 12%, 5% 8%, 0% 14%)',
    exit: { x: '-60vw', y: '-60vh', rotate: -22 },
  },
  // top-right
  {
    clip: 'polygon(55% 0%, 100% 0%, 100% 14%, 92% 8%, 80% 13%, 68% 7%, 60% 11%, 52% 8%)',
    exit: { x: '60vw', y: '-60vh', rotate: 18 },
  },
  // left
  {
    clip: 'polygon(0% 14%, 5% 8%, 16% 12%, 14% 28%, 8% 40%, 14% 54%, 6% 66%, 0% 60%)',
    exit: { x: '-80vw', y: '10vh', rotate: -15 },
  },
  // right
  {
    clip: 'polygon(100% 14%, 92% 8%, 94% 26%, 100% 38%, 94% 52%, 98% 66%, 100% 60%)',
    exit: { x: '80vw', y: '10vh', rotate: 12 },
  },
  // bottom-left
  {
    clip: 'polygon(0% 60%, 6% 66%, 14% 54%, 10% 72%, 4% 82%, 12% 90%, 5% 100%, 0% 100%)',
    exit: { x: '-60vw', y: '70vh', rotate: -20 },
  },
  // bottom-right
  {
    clip: 'polygon(100% 60%, 98% 66%, 94% 78%, 100% 86%, 92% 94%, 100% 100%)',
    exit: { x: '60vw', y: '70vh', rotate: 16 },
  },
  // center — the big middle piece that cracks open
  {
    clip: 'polygon(5% 8%, 52% 8%, 55% 0%, 100% 0%, 100% 14%, 94% 26%, 100% 38%, 94% 52%, 98% 66%, 100% 60%, 100% 100%, 92% 94%, 80% 98%, 65% 93%, 50% 100%, 35% 94%, 20% 99%, 8% 94%, 0% 100%, 0% 60%, 6% 66%, 14% 54%, 8% 40%, 14% 28%, 16% 12%)',
    exit: { y: '100vh', rotate: 4, scale: 0.8 },
  },
]

function TearPanels({ tearing }) {
  return (
    <>
      {TEAR_PANELS.map((panel, i) => (
        <motion.div
          key={i}
          className="fixed inset-0 pointer-events-none z-[190]"
          style={{
            clipPath: panel.clip,
            background: '#f5f0e8',
            backgroundImage: `
              repeating-linear-gradient(90deg, transparent 71px, rgba(220,60,60,0.18) 71px, rgba(220,60,60,0.18) 73px, transparent 73px),
              repeating-linear-gradient(180deg, transparent, transparent 31px, rgba(100,130,200,0.18) 31px, rgba(100,130,200,0.18) 32px)
            `,
          }}
          animate={tearing ? {
            ...panel.exit,
            opacity: [1, 1, 0],
            transition: { duration: 0.65, delay: i * 0.03, ease: [0.2, 0, 0.8, 1] },
          } : {}}
        />
      ))}
    </>
  )
}

export default function LandingIntro({ onEnter }) {
  const [phase, setPhase] = useState('idle')   // idle | crack | tear | done
  const fadeTimerRef = useRef(null)

  function handleClick() {
    if (phase !== 'idle') return

    // Play music
    try {
      const audio = new Audio('/peach-riot-intro-music.mp3')
      audio.volume = 0.85
      audio.play().catch(() => {})
      fadeTimerRef.current = setTimeout(() => fadeAudio(audio, 0, 2000), 5000)
    } catch (e) {}

    // crack (shiver) → tear → reveal
    setPhase('crack')
    setTimeout(() => {
      setPhase('tear')
      fireIntroConfetti()
    }, 700)
    setTimeout(() => {
      setPhase('done')
      onEnter()
    }, 1400)
  }

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <>
          {/* ── Tear panels fly away on crack ── */}
          <TearPanels tearing={phase === 'tear'} />

          {/* ── Main intro screen ── */}
          <motion.div
            key="landing"
            className="fixed inset-0 z-[200] flex flex-col items-center justify-center"
            style={{ background: '#f5f0e8' }}
            animate={phase === 'tear' ? { opacity: 0, transition: { duration: 0.3, delay: 0.3 } } : {}}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            {/* Notebook lines */}
            <div className="absolute inset-0 pointer-events-none" style={{
              backgroundImage: `
                repeating-linear-gradient(90deg, transparent 71px, rgba(220,60,60,0.18) 71px, rgba(220,60,60,0.18) 73px, transparent 73px),
                repeating-linear-gradient(180deg, transparent, transparent 31px, rgba(100,130,200,0.18) 31px, rgba(100,130,200,0.18) 32px)
              `,
            }} />

            {/* Floating emojis */}
            {FLOATERS.map((f, i) => (
              <motion.span
                key={i}
                className="absolute pointer-events-none select-none"
                style={{ left: f.x, top: f.y, fontSize: f.size, opacity: 0.35 }}
                animate={{ y: [0, -10, 0], rotate: [0, 8, -5, 0] }}
                transition={{ duration: f.dur, delay: f.delay, repeat: Infinity, ease: 'easeInOut' }}
              >
                {f.emoji}
              </motion.span>
            ))}

            {/* Main content */}
            <div className="relative flex flex-col items-center gap-6 z-10">

              {/* CTA */}
              <motion.p
                className="font-marker text-zinc-600"
                style={{ fontSize: 18, rotate: '-1.5deg', letterSpacing: '0.04em' }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: [0, 1], y: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                click to unbox the riot ↯
              </motion.p>

              {/* Mystery box button */}
              <motion.button
                onClick={handleClick}
                className="relative flex flex-col items-center justify-center cursor-pointer select-none"
                style={{ background: 'none', border: 'none', padding: 0 }}
                animate={
                  phase === 'crack'
                    ? { x: [0,-12,10,-9,8,-6,5,-4,3,-2,0], y: [0,4,-4,3,-3,2,-2,1,0], rotate: [0,-5,5,-4,4,-2,2,0] }
                    : phase === 'tear'
                    ? { scale: [1, 1.5, 0], opacity: [1, 1, 0] }
                    : {}
                }
                transition={
                  phase === 'crack' ? { duration: 0.65, ease: 'linear' }
                  : phase === 'tear' ? { duration: 0.3, ease: 'easeIn' }
                  : {}
                }
                whileHover={phase === 'idle' ? { scale: 1.06, y: -6, rotate: 2 } : {}}
                whileTap={phase === 'idle' ? { scale: 0.95 } : {}}
              >
                <div style={{ position: 'relative' }}>
                  {/* Crack SVG overlay — visible during crack phase */}
                  <AnimatePresence>
                    {phase === 'crack' && (
                      <motion.svg
                        key="crack"
                        viewBox="0 0 200 200"
                        style={{ position: 'absolute', inset: 0, width: 200, height: 200, zIndex: 10, pointerEvents: 'none' }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        {/* Jagged crack lines radiating from center */}
                        <path d="M100 100 L80 60 L95 75 L75 30" stroke="#1c1008" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
                        <path d="M100 100 L130 55 L118 72 L145 25" stroke="#1c1008" strokeWidth="2" fill="none" strokeLinecap="round"/>
                        <path d="M100 100 L60 120 L72 108 L40 135" stroke="#1c1008" strokeWidth="2" fill="none" strokeLinecap="round"/>
                        <path d="M100 100 L145 130 L130 118 L160 145" stroke="#1c1008" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
                        <path d="M100 100 L105 150 L100 132 L108 170" stroke="#1c1008" strokeWidth="2" fill="none" strokeLinecap="round"/>
                      </motion.svg>
                    )}
                  </AnimatePresence>

                  {/* Box */}
                  <div style={{
                    width: 200, height: 200, borderRadius: 24,
                    background: 'linear-gradient(135deg, #fff9f0 0%, #fef3c7 50%, #fff9f0 100%)',
                    border: '3px solid #1c1008',
                    outline: '4px solid #fff', outlineOffset: 3,
                    boxShadow: '6px 6px 0 rgba(0,0,0,0.22), 12px 12px 0 rgba(0,0,0,0.10)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexDirection: 'column', gap: 4,
                    position: 'relative', overflow: 'hidden',
                  }}>
                    <div style={{
                      position: 'absolute', top: 12, left: 0, right: 0, height: 18,
                      background: '#e85d04', opacity: 0.82,
                      backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.25) 0px, rgba(255,255,255,0.25) 2px, transparent 2px, transparent 8px)',
                    }} />
                    <motion.span
                      style={{ fontSize: 80, lineHeight: 1, zIndex: 1 }}
                      animate={{ rotate: [0, -3, 3, -2, 2, 0], scale: [1, 1.04, 1] }}
                      transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      🍑
                    </motion.span>
                    <div style={{
                      position: 'absolute', bottom: 14, right: 14,
                      width: 32, height: 32, borderRadius: '50%',
                      background: '#1c1008', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <span style={{ fontFamily: "'Permanent Marker', cursive", fontSize: 18, color: '#fbbf24', lineHeight: 1 }}>?</span>
                    </div>
                    <span style={{ position: 'absolute', top: 36, left: 10, fontSize: 14, color: '#e85d04', opacity: 0.7 }}>★</span>
                    <span style={{ position: 'absolute', top: 36, right: 10, fontSize: 14, color: '#e85d04', opacity: 0.7 }}>★</span>
                  </div>

                  <div style={{ marginTop: 10, textAlign: 'center', fontFamily: "'Permanent Marker', cursive", fontSize: 15, color: '#1c1008', letterSpacing: '0.12em', opacity: 0.6 }}>
                    PEACH RIOT™
                  </div>
                </div>
              </motion.button>

              {/* Title */}
              <div className="flex flex-col items-center gap-1 text-center">
                <motion.h1
                  className="font-hand font-bold leading-none"
                  style={{ fontSize: 'clamp(3.5rem, 10vw, 6.5rem)', color: '#1c1008' }}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 300, damping: 20 }}
                >
                  Peach{' '}
                  <span style={{ color: '#e85d04', WebkitTextStroke: '2px #1c1008', textShadow: '4px 4px 0 #fbbf24' }}>
                    Riot
                  </span>
                </motion.h1>
                <motion.p
                  className="font-hand text-xl text-zinc-700"
                  style={{ rotate: '-1deg' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35 }}
                >
                  blind-box designer toys · 9 figures · 3 series
                </motion.p>
              </div>

              {/* Pulsing glow ring */}
              <motion.div
                className="absolute pointer-events-none"
                style={{ width: 220, height: 220, borderRadius: 28, border: '2px solid #e85d04', opacity: 0, top: 0 }}
                animate={{ opacity: [0, 0.4, 0], scale: [0.95, 1.08, 0.95] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
              />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
