import { Suspense, lazy, Component, useRef, useState } from 'react'
import { motion, useAnimation, AnimatePresence } from 'framer-motion'
import { seriesMeta } from '../data/toyData'

const Spline = lazy(() => import('@splinetool/react-spline'))

// ⚠️  Replace with the .splinecode URL from Spline's Export → For Web → Public URL panel
const SPLINE_URL = 'https://prod.spline.design/KFjWBhot6FjyiIsR/scene.splinecode'

class SplineErrorBoundary extends Component {
  state = { error: false }
  static getDerivedStateFromError() { return { error: true } }
  render() {
    return this.state.error ? <SplineFallback /> : this.props.children
  }
}


function SplineFallback() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4">
      <div className="text-7xl">🏪</div>
      <p className="font-hand text-base text-zinc-500 tracking-wide">
        loading vending machine…
      </p>
    </div>
  )
}


// ── Gold peach coin ───────────────────────────────────────────────────────────
function Coin({ fromRef, slotRef, onDone }) {
  // Measure start (button center) and end (coin slot) positions
  const from = fromRef.current?.getBoundingClientRect() ?? { left: 0, top: 0, width: 0, height: 0 }
  const to   = slotRef.current?.getBoundingClientRect()  ?? { left: 0, top: 0, width: 0, height: 0 }

  const startX = from.left + from.width  / 2
  const startY = from.top  + from.height / 2
  const endX   = to.left   + to.width    / 2
  const endY   = to.top    + to.height   / 2

  return (
    <motion.div
      style={{
        position: 'fixed',
        left: startX - 28,
        top:  startY - 28,
        width: 56, height: 56,
        borderRadius: '50%',
        background: 'radial-gradient(circle at 35% 30%, #fde68a, #f59e0b 55%, #b45309)',
        border: '3px solid #92400e',
        boxShadow: '0 0 0 2px #fde68a inset, 2px 4px 10px rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 26,
        zIndex: 9999,
        pointerEvents: 'none',
        userSelect: 'none',
      }}
      initial={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
      animate={{
        x:       [0, endX - startX],
        y:       [0, endY - startY],
        scale:   [1, 0.15],
        opacity: [1, 0],
        rotate:  [0, 360],
      }}
      transition={{ duration: 1.2, ease: 'easeIn' }}
      onAnimationComplete={onDone}
    >
      🍑
    </motion.div>
  )
}

export default function VendingMachine({ activeSeries, onDispense, isRare, isShaking, onSplineLoad }) {
  const meta       = seriesMeta[activeSeries]
  const controls   = useAnimation()
  const splineRef  = useRef(null)
  const buttonRef  = useRef(null)
  const slotRef    = useRef(null)
  const [showCoin, setShowCoin] = useState(false)

  // Jitter on click
  if (isShaking) {
    controls.start({
      x: [0, -7, 7, -6, 6, -4, 4, -3, 3, -2, 2, 0],
      y: [0,  3,-3,  2,-2,  1,-1,  0],
      transition: { duration: 0.5, ease: 'linear' },
    }).then(() => controls.start({ x: 0, y: 0 }))
  }

  function handleLoad(splineApp) {
    splineRef.current = splineApp
    onSplineLoad?.(splineApp)
  }

  function handleSplineMouseDown() {
    handleInsertCoin()
  }

  function handleInsertCoin() {
    if (showCoin) return
    setShowCoin(true)
  }

  function handleCoinDone() {
    setShowCoin(false)
    // Trigger Spline box rise + keypad light
    try {
      splineRef.current?.emitEvent('mouseDown', 'Box_Trigger')
    } catch (e) {}
    // Machine shake 200ms after coin disappears
    setTimeout(() => {
      try { splineRef.current?.emitEvent('mouseDown', 'Keypad_Light') } catch (e) {}
    }, 200)
    onDispense()
  }

  return (
    <div className="relative w-full flex flex-col items-center gap-8 overflow-visible">

      {/* ── Coin slot target — invisible anchor positioned on the machine ── */}
      {/* Adjust top/left to match where the coin slot appears in your Spline scene */}
      <div
        ref={slotRef}
        style={{
          position: 'absolute',
          top: 520, left: '50%',
          width: 10, height: 10,
          transform: 'translateX(-50%)',
          pointerEvents: 'none',
        }}
      />

      {/* Dispense button */}
      <motion.button
        ref={buttonRef}
        onClick={handleInsertCoin}
        whileHover={{ scale: 1.07, y: -4, rotate: 1 }}
        whileTap={{ scale: 0.93, rotate: -1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 10 }}
        className="font-hand font-bold text-xl px-12 py-3 cursor-pointer"
        style={{
          background: meta.accent,
          color: '#1c1008',
          border: '2.5px solid #1c1008',
          outline: '3px solid #fff',
          outlineOffset: 3,
          borderRadius: 4,
          rotate: '-1deg',
          boxShadow:
            '3px 3px 0 rgba(0,0,0,0.28), 6px 6px 0 rgba(0,0,0,0.14), 9px 9px 0 rgba(0,0,0,0.06)',
          clipPath: 'polygon(1% 0%, 99% 2%, 100% 98%, 98% 100%, 0% 99%, 2% 1%)',
        }}
      >
        Insert Coin ↯
      </motion.button>

      {/* ── Spline scene ── */}
      <motion.div
        key={activeSeries}
        animate={controls}
        initial={{ opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
        className="z-10"
        style={{ width: 1600, height: 900, background: 'transparent' }}
      >
        <SplineErrorBoundary>
          <Suspense fallback={<SplineFallback />}>
            <Spline
              scene={SPLINE_URL}
              onLoad={handleLoad}
              onMouseDown={handleSplineMouseDown}
              style={{ width: '100%', height: '100%', background: 'transparent', border: 'none', outline: 'none' }}
            />
          </Suspense>
        </SplineErrorBoundary>
      </motion.div>

      {/* ── Flying coin ── */}
      <AnimatePresence>
        {showCoin && (
          <Coin
            key="coin"
            fromRef={buttonRef}
            slotRef={slotRef}
            onDone={handleCoinDone}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
