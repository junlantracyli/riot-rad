import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { deriveSkills } from '../data/toyData'

// ── Paper flutter sound ───────────────────────────────────────────────────────
function playFlutterSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const t   = ctx.currentTime
    const len  = Math.floor(ctx.sampleRate * 0.18)
    const buf  = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5)
    const src  = ctx.createBufferSource()
    const bp   = ctx.createBiquadFilter()
    const gain = ctx.createGain()
    src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 0.8
    gain.gain.setValueAtTime(0.35, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
    src.connect(bp); bp.connect(gain); gain.connect(ctx.destination)
    src.start(t)
    const co = ctx.createOscillator(), cg = ctx.createGain()
    co.type = 'triangle'; co.frequency.setValueAtTime(1800, t + 0.05); co.frequency.exponentialRampToValueAtTime(400, t + 0.1)
    cg.gain.setValueAtTime(0.18, t + 0.05); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
    co.connect(cg); cg.connect(ctx.destination); co.start(t + 0.05); co.stop(t + 0.15)
  } catch (e) {}
}

// ── Skill bar ─────────────────────────────────────────────────────────────────
function SkillBar({ label, value, color, delay }) {
  return (
    <div className="w-full">
      <div className="flex justify-between items-baseline mb-0.5">
        <span style={{ fontFamily: "'Caveat', cursive", fontSize: 13, color, letterSpacing: '0.05em' }}>{label}</span>
        <span style={{ fontFamily: "'Caveat', cursive", fontSize: 11, color, opacity: 0.8 }}>{value}/10</span>
      </div>
      <div style={{ height: 6, background: 'rgba(255,255,255,0.12)', borderRadius: 3, overflow: 'hidden', border: `1px solid ${color}44` }}>
        <motion.div
          style={{ height: '100%', borderRadius: 3, background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value * 10}%` }}
          transition={{ duration: 0.7, delay, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

// ── Per-series config ─────────────────────────────────────────────────────────
const SERIES_CONFIG = {
  'Industrial Lab': {
    emoji: '🧪',
    tags: ['HYPER-ACTIVE', 'BASS-BOOSTED', 'VOLTAGE: HIGH'],
    tagColor: '#b3ff00', tagBg: 'rgba(179,255,0,0.12)', tagBorder: 'rgba(179,255,0,0.35)',
  },
  'À La Mode': {
    emoji: '🥐',
    tags: ['SUGAR-COATED', 'EXTRA-FLUFFY', 'BUTTERY'],
    tagColor: '#c026d3', tagBg: 'rgba(192,38,211,0.1)', tagBorder: 'rgba(249,180,212,0.5)',
  },
  'Winter Break': {
    emoji: '❄️',
    tags: ['SUB-ZERO', 'COZY-CORE', 'PEAK-PERFORMANCE'],
    tagColor: '#bae6fd', tagBg: 'rgba(186,230,253,0.1)', tagBorder: 'rgba(186,230,253,0.3)',
  },
}

// Deterministic serial number from toy id
function serialNumber(toy) {
  const hash = toy.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const num = 100 + (hash % 900)
  return `PR-${num}-${toy.character.toUpperCase()}`
}

// ── Lab Tag header ─────────────────────────────────────────────────────────────
function LabTag({ toy, accentColor, dividerColor }) {
  const cfg = SERIES_CONFIG[toy.series]
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: `${accentColor}11`, border: `1px solid ${dividerColor}`, borderRadius: 4, marginBottom: 2 }}>
      <span style={{ fontSize: 32, lineHeight: 1 }}>{cfg.emoji}</span>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontFamily: 'monospace', fontSize: 9, color: accentColor, letterSpacing: '0.08em', opacity: 0.9 }}>
          SN: {serialNumber(toy)}
        </div>
        <div style={{ fontFamily: 'monospace', fontSize: 9, color: accentColor, letterSpacing: '0.08em', opacity: 0.65, marginTop: 2 }}>
          PROD: 03.30.2026
        </div>
      </div>
    </div>
  )
}

// ── Personality pill tags ──────────────────────────────────────────────────────
function PersonalityTags({ series }) {
  const cfg = SERIES_CONFIG[series]
  if (!cfg) return null
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'center' }}>
      {cfg.tags.map(tag => (
        <span key={tag} style={{
          fontFamily: 'monospace', fontSize: 8, letterSpacing: '0.06em',
          color: cfg.tagColor, background: cfg.tagBg,
          border: `1px solid ${cfg.tagBorder}`,
          borderRadius: 20, padding: '2px 7px',
        }}>
          {tag}
        </span>
      ))}
    </div>
  )
}

// ── Rare certified stamp ───────────────────────────────────────────────────────
function RareStamp() {
  return (
    <div style={{
      display: 'flex', justifyContent: 'center', shrink: 0,
    }}>
      <div style={{
        transform: 'rotate(-8deg)',
        border: '2px dashed #fbbf24',
        borderRadius: 4, padding: '3px 14px',
        textAlign: 'center',
        background: 'rgba(251,191,36,0.07)',
        display: 'inline-block',
      }}>
        <span style={{ fontFamily: "'Permanent Marker', cursive", fontSize: 13, color: '#fbbf24', letterSpacing: '0.12em' }}>
          CERTIFIED RARE
        </span>
      </div>
    </div>
  )
}

// ── Wireframe ghost SVGs ──────────────────────────────────────────────────────
function WireframeGhost({ series }) {
  const style = { width: 140, height: 160 }
  if (series === 'Industrial Lab') return (
    <svg viewBox="0 0 120 140" fill="none" style={{ ...style, opacity: 0.35 }}>
      <rect x="20" y="15" width="80" height="110" rx="4" stroke="#b3ff00" strokeWidth="1.5" strokeDasharray="4 3"/>
      <circle cx="60" cy="45" r="20" stroke="#b3ff00" strokeWidth="1.2"/>
      <line x1="30" y1="70" x2="90" y2="70" stroke="#b3ff00" strokeWidth="1" strokeDasharray="3 3"/>
      <line x1="50" y1="80" x2="50" y2="110" stroke="#b3ff00" strokeWidth="1"/>
      <line x1="70" y1="80" x2="70" y2="110" stroke="#b3ff00" strokeWidth="1"/>
      <circle cx="50" cy="115" r="4" stroke="#b3ff00" strokeWidth="1.2"/>
      <circle cx="70" cy="115" r="4" stroke="#b3ff00" strokeWidth="1.2"/>
      <line x1="20" y1="45" x2="40" y2="45" stroke="#00ffe7" strokeWidth="1.2"/>
      <line x1="80" y1="45" x2="100" y2="45" stroke="#00ffe7" strokeWidth="1.2"/>
      <text x="60" y="58" textAnchor="middle" fill="#b3ff00" fontSize="9" fontFamily="monospace">UNIT</text>
    </svg>
  )
  if (series === 'À La Mode') return (
    <svg viewBox="0 0 120 140" fill="none" style={{ ...style, opacity: 0.38 }}>
      <ellipse cx="60" cy="35" rx="28" ry="22" stroke="#f9b4d4" strokeWidth="1.5" strokeDasharray="4 3"/>
      <path d="M32 60 Q60 45 88 60 L90 120 Q60 128 30 120 Z" stroke="#f9b4d4" strokeWidth="1.5" strokeDasharray="4 3"/>
      <line x1="38" y1="78" x2="82" y2="78" stroke="#c4b5fd" strokeWidth="1.2" strokeDasharray="3 3"/>
      <line x1="38" y1="90" x2="82" y2="90" stroke="#c4b5fd" strokeWidth="1.2" strokeDasharray="3 3"/>
      <line x1="38" y1="102" x2="82" y2="102" stroke="#c4b5fd" strokeWidth="1.2" strokeDasharray="3 3"/>
      <circle cx="60" cy="35" r="10" stroke="#f9b4d4" strokeWidth="1.2"/>
      <text x="60" y="39" textAnchor="middle" fill="#f9b4d4" fontSize="9" fontFamily="'Caveat', cursive">✿</text>
    </svg>
  )
  return (
    <svg viewBox="0 0 120 140" fill="none" style={{ ...style, opacity: 0.35 }}>
      <rect x="15" y="15" width="90" height="110" rx="8" stroke="#bae6fd" strokeWidth="1.5" strokeDasharray="4 3"/>
      <line x1="15" y1="50" x2="105" y2="50" stroke="#bae6fd" strokeWidth="1.2"/>
      <circle cx="60" cy="80" r="22" stroke="#a5f3fc" strokeWidth="1.5" strokeDasharray="3 3"/>
      <line x1="60" y1="58" x2="60" y2="102" stroke="#bae6fd" strokeWidth="1.2"/>
      <line x1="38" y1="80" x2="82" y2="80" stroke="#bae6fd" strokeWidth="1.2"/>
      <line x1="44" y1="64" x2="76" y2="96" stroke="#a5f3fc" strokeWidth="1"/>
      <line x1="76" y1="64" x2="44" y2="96" stroke="#a5f3fc" strokeWidth="1"/>
      <text x="60" y="32" textAnchor="middle" fill="#bae6fd" fontSize="8" fontFamily="monospace">LIFT PASS</text>
    </svg>
  )
}

// ── Back face content (no transform — parent handles the flip) ─────────────────
function LabBack({ toy, skills }) {
  return (
    <div className="absolute inset-0 flex flex-col p-4 rounded-md overflow-hidden gap-3"
      style={{
        background: '#0d1117',
        border: '1.5px solid #b3ff0044',
        backgroundImage: 'repeating-linear-gradient(0deg,rgba(179,255,0,0.04) 0px,rgba(179,255,0,0.04) 1px,transparent 1px,transparent 20px),repeating-linear-gradient(90deg,rgba(179,255,0,0.04) 0px,rgba(179,255,0,0.04) 1px,transparent 1px,transparent 20px)',
      }}
    >
      {/* Lab tag */}
      <LabTag toy={toy} accentColor="#b3ff00" dividerColor="rgba(179,255,0,0.2)" />
      {/* Name */}
      <div className="text-center shrink-0">
        <span style={{ fontFamily: "'Caveat', cursive", fontSize: 20, color: '#b3ff00', letterSpacing: '0.04em', lineHeight: 1.1 }}>{toy.name}</span>
      </div>
      {/* Personality tags */}
      <PersonalityTags series={toy.series} />
      {/* Divider */}
      <div style={{ borderTop: '1px solid rgba(179,255,0,0.15)', margin: '0 0' }} />
      {/* Skill bars */}
      <div className="flex flex-col gap-2 shrink-0">
        {skills.map((s, i) => <SkillBar key={s.label} label={s.label} value={s.value} color="#b3ff00" delay={0.15 + i * 0.1} />)}
      </div>
      {/* Rare stamp */}
      {toy.rarity === 'Rare' && <RareStamp />}
      {/* Footer */}
      <div className="text-center shrink-0 mt-auto" style={{ borderTop: '1px solid #b3ff0033', paddingTop: 6 }}>
        <span style={{ fontFamily: 'monospace', fontSize: 9, color: '#b3ff0055', letterSpacing: '0.1em' }}>
          PEACH RIOT™ SERIES 01
        </span>
      </div>
    </div>
  )
}

function BakeryBack({ toy, skills }) {
  return (
    <div className="absolute inset-0 flex flex-col p-4 rounded-md overflow-hidden gap-3"
      style={{
        background: '#fff8f5',
        border: '1.5px solid #f9b4d466',
        backgroundImage: 'repeating-linear-gradient(180deg,transparent 0px,transparent 24px,#f9b4d433 24px,#f9b4d433 25px)',
      }}
    >
      {/* Lab tag */}
      <LabTag toy={toy} accentColor="#9333ea" dividerColor="rgba(249,180,212,0.4)" />
      {/* Name */}
      <div className="text-center shrink-0">
        <span style={{ fontFamily: "'Caveat', cursive", fontSize: 20, color: '#9333ea', letterSpacing: '0.04em', lineHeight: 1.1 }}>{toy.name}</span>
      </div>
      {/* Personality tags */}
      <PersonalityTags series={toy.series} />
      {/* Divider */}
      <div style={{ borderTop: '1px solid rgba(249,180,212,0.3)', margin: '0 0' }} />
      {/* Skill bars */}
      <div className="flex flex-col gap-2 shrink-0">
        {skills.map((s, i) => <SkillBar key={s.label} label={s.label} value={s.value} color="#c026d3" delay={0.15 + i * 0.1} />)}
      </div>
      {/* Rare stamp */}
      {toy.rarity === 'Rare' && <RareStamp />}
      {/* Footer */}
      <div className="flex items-center justify-between shrink-0 mt-auto" style={{ borderTop: '1px solid #f9b4d444', paddingTop: 5 }}>
        <span style={{ fontFamily: 'monospace', fontSize: 9, color: '#c026d366', letterSpacing: '0.08em' }}>À LA MODE 🥐</span>
        <span style={{ fontFamily: 'monospace', fontSize: 9, color: toy.rarity === 'Rare' ? '#f59e0b' : '#c026d366' }}>
          {toy.rarity === 'Rare' ? '★ RARE' : 'COMMON'}
        </span>
      </div>
    </div>
  )
}

function WinterBack({ toy, skills }) {
  return (
    <div className="absolute inset-0 flex flex-col p-4 rounded-md overflow-hidden gap-3"
      style={{
        background: '#0c1a2e',
        border: '1.5px solid #bae6fd44',
        backgroundImage: 'repeating-linear-gradient(135deg,rgba(186,230,253,0.03) 0px,rgba(186,230,253,0.03) 1px,transparent 1px,transparent 18px)',
      }}
    >
      {/* Lab tag */}
      <LabTag toy={toy} accentColor="#bae6fd" dividerColor="rgba(186,230,253,0.2)" />
      {/* Name */}
      <div className="text-center shrink-0">
        <span style={{ fontFamily: "'Caveat', cursive", fontSize: 20, color: '#bae6fd', letterSpacing: '0.04em', lineHeight: 1.1 }}>{toy.name}</span>
      </div>
      {/* Personality tags */}
      <PersonalityTags series={toy.series} />
      {/* Divider */}
      <div style={{ borderTop: '1px solid rgba(186,230,253,0.15)', margin: '0 0' }} />
      {/* Skill bars */}
      <div className="flex flex-col gap-2 shrink-0">
        {skills.map((s, i) => <SkillBar key={s.label} label={s.label} value={s.value} color="#bae6fd" delay={0.15 + i * 0.1} />)}
      </div>
      {/* Rare stamp */}
      {toy.rarity === 'Rare' && <RareStamp />}
      {/* Footer */}
      <div className="text-center shrink-0 mt-auto" style={{ borderTop: '1px solid #bae6fd22', paddingTop: 6 }}>
        <span style={{ fontFamily: 'monospace', fontSize: 9, color: '#bae6fd44', letterSpacing: '0.1em' }}>
          PEACH RIOT™ SERIES 01
        </span>
      </div>
    </div>
  )
}

const CARD_BACKS = {
  'Industrial Lab': LabBack,
  'À La Mode':      BakeryBack,
  'Winter Break':   WinterBack,
}

// ── Sticker helpers (copied here to avoid circular deps) ─────────────────────
const SERIES_STICKER = {
  'Industrial Lab': { emoji: '⚙️', bg: '#c8f542', color: '#1a2e00', label: 'KEPT!' },
  'À La Mode':      { emoji: '🥐', bg: '#f9b4d4', color: '#4a0020', label: 'KEPT!' },
  'Winter Break':   { emoji: '❄️', bg: '#a8d8f0', color: '#002040', label: 'KEPT!' },
}
function getStickerRotation(id) {
  const hash = id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return ((hash % 31) - 15)
}

function WashiTape({ color }) {
  return (
    <motion.div
      className="absolute -top-3 left-1/2 -translate-x-1/2 z-10"
      initial={{ scale: 0, rotate: -20 }}
      animate={{ scale: 1, rotate: -8 }}
      transition={{ type: 'spring', stiffness: 500, damping: 14 }}
      style={{
        width: 36, height: 14, background: color, opacity: 0.88,
        backgroundImage: 'repeating-linear-gradient(90deg,rgba(255,255,255,0.3) 0px,rgba(255,255,255,0.3) 1px,transparent 1px,transparent 6px)',
        borderTop: '1px solid rgba(0,0,0,0.1)', borderBottom: '1px solid rgba(0,0,0,0.1)',
        clipPath: 'polygon(4% 0%,96% 2%,100% 100%,0% 98%)',
        boxShadow: '1px 2px 0 rgba(0,0,0,0.15)',
      }}
    />
  )
}

function CollectedSticker({ toy }) {
  const config = SERIES_STICKER[toy.series] ?? SERIES_STICKER['Industrial Lab']
  const rotation = getStickerRotation(toy.id)
  const hash = toy.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const side = hash % 2 === 0 ? { top: -10, left: -10 } : { top: -10, right: -10 }
  const fromX = hash % 2 === 0 ? -120 : 120
  const fromY = -140
  return (
    <motion.div
      className="absolute pointer-events-none z-20"
      style={{ ...side }}
      initial={{ x: fromX, y: fromY, scale: 0.4, rotate: rotation + (hash % 2 === 0 ? -45 : 45), opacity: 0 }}
      animate={[
        { x: fromX * 0.2, y: fromY * 0.2, scale: 1.3, rotate: rotation + (hash % 2 === 0 ? -10 : 10), opacity: 1, transition: { duration: 0.22, ease: [0.2,0,0.4,1] } },
        { x: 0, y: 0, scale: [1.3, 0.85, 1.15], rotate: rotation, transition: { duration: 0.28, ease: [0.1,0.8,0.3,1] } },
        { x: 0, y: 0, scale: 1, rotate: rotation, transition: { type: 'spring', stiffness: 500, damping: 12 } },
      ]}
    >
      <div className="flex flex-col items-center justify-center" style={{ width: 48, height: 48, borderRadius: '50%', background: `radial-gradient(circle at 35% 35%, ${config.bg}, ${config.bg}cc)`, border: '2px solid rgba(255,255,255,0.9)', boxShadow: '0 2px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.5)' }}>
        <span style={{ fontSize: 20, lineHeight: 1 }}>{config.emoji}</span>
        <span style={{ fontFamily: "'Permanent Marker', cursive", fontSize: 8, color: config.color, letterSpacing: '0.04em', marginTop: 1 }}>{config.label}</span>
      </div>
    </motion.div>
  )
}

// ── Expanded fullscreen card overlay ─────────────────────────────────────────
function ExpandedCard({ toy, onClose }) {
  const [flipped, setFlipped] = useState(false)
  const skills = deriveSkills(toy)
  const CardBack = CARD_BACKS[toy.series] ?? LabBack
  const tilt = ((toy.id.charCodeAt(0) * 7 + toy.id.charCodeAt(1) * 3) % 11) - 5

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0"
        style={{ background: 'rgba(28,16,8,0.75)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}
      />

      {/* Card */}
      <motion.div
        className="relative z-10"
        style={{ width: 360, height: 480, perspective: 1000 }}
        initial={{ scale: 0.5, y: 60, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.5, y: 60, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 340, damping: 22 }}
        onClick={(e) => { e.stopPropagation(); playFlutterSound(); setFlipped(f => !f) }}
      >
        <motion.div
          style={{ width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d' }}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        >
          {/* Front */}
          <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', borderRadius: 8, overflow: 'visible' }}>
            <WashiTape color={SERIES_STICKER[toy.series]?.bg ?? '#c8f542'} />
            <motion.img
              src={toy.imagePath}
              alt={toy.name}
              style={{ width: '100%', height: '100%', objectFit: 'contain', rotate: `${tilt}deg`, border: '4px solid #fff', boxShadow: '3px 3px 0 rgba(0,0,0,0.2),6px 6px 0 rgba(0,0,0,0.1)', borderRadius: 4, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
            />
            <CollectedSticker toy={toy} />
            <div style={{ position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)', fontFamily: "'Caveat', cursive", fontSize: 12, color: '#71717a', whiteSpace: 'nowrap' }}>
              {flipped ? '' : 'tap to flip ↺'}
            </div>
          </div>

          {/* Back */}
          <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: 8, overflow: 'hidden' }}>
            <CardBack toy={toy} skills={skills} />
          </div>
        </motion.div>

        {/* Close hint */}
        <div style={{ position: 'absolute', bottom: -32, left: '50%', transform: 'translateX(-50%)', fontFamily: "'Caveat', cursive", fontSize: 13, color: 'rgba(255,255,255,0.6)', whiteSpace: 'nowrap' }}>
          click outside to close
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── CollectionCard ─────────────────────────────────────────────────────────────
export default function CollectionCard({ toy, kept, washiColor, toyIndex }) {
  const [expanded, setExpanded] = useState(false)
  const tilt = ((toy.id.charCodeAt(0) * 7 + toy.id.charCodeAt(1) * 3) % 11) - 5

  function handleClick() {
    if (!kept) return
    playFlutterSound()
    setExpanded(true)
  }

  return (
    <>
      <div className="flex flex-col items-center gap-1">
        <motion.div
          className="relative w-full aspect-square"
          style={{ cursor: kept ? 'pointer' : 'default', overflow: 'visible' }}
          onClick={handleClick}
          whileHover={kept ? { scale: 1.06, y: -4 } : {}}
          transition={{ type: 'spring', stiffness: 350, damping: 18 }}
        >
          {kept ? (
            <div className="relative w-full h-full" style={{ overflow: 'visible' }}>
              <WashiTape color={washiColor} />
              <motion.img
                layoutId={`toy-img-${toy.id}`}
                src={toy.imagePath}
                alt={toy.name}
                className="w-full h-full object-contain"
                style={{
                  rotate: `${tilt}deg`,
                  border: '4px solid #fff',
                  boxShadow: '2px 2px 0 rgba(0,0,0,0.2),4px 4px 0 rgba(0,0,0,0.1)',
                  borderRadius: 2,
                }}
                initial={{ scale: 1.4, rotate: tilt + (toyIndex % 2 === 0 ? 8 : -8) }}
                animate={{ scale: 1, rotate: tilt }}
                transition={{ type: 'spring', stiffness: 300, damping: 14 }}
              />
              <CollectedSticker toy={toy} />
              {/* Flip hint on thumbnail */}
              <motion.div
                className="absolute bottom-1 right-1 pointer-events-none"
                animate={{ opacity: [0, 0.6, 0] }}
                transition={{ duration: 2, delay: 1.5, repeat: Infinity, repeatDelay: 5 }}
                style={{ fontFamily: "'Caveat', cursive", fontSize: 10, color: '#71717a' }}
              >
                flip ↺
              </motion.div>
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 opacity-30"
              style={{ border: '2px dashed rgba(0,0,0,0.18)', borderRadius: 4, background: 'rgba(0,0,0,0.02)' }}>
              <div className="text-3xl">?</div>
              <div style={{ fontFamily: "'Caveat', cursive", fontSize: 12, color: '#71717a', textAlign: 'center', padding: '0 4px', lineHeight: 1.2 }}>
                {toy.character}
              </div>
            </div>
          )}
        </motion.div>

        <p className="font-hand text-sm text-zinc-700 text-center leading-tight" style={{ opacity: kept ? 1 : 0.5 }}>
          {kept ? toy.name : '— — —'}
        </p>
        {kept && toy.rarity === 'Rare' && (
          <span className="font-marker text-xs text-amber-500">✦ RARE</span>
        )}
      </div>

      {/* Fullscreen expanded overlay */}
      <AnimatePresence>
        {expanded && (
          <ExpandedCard key="expanded" toy={toy} onClose={() => setExpanded(false)} />
        )}
      </AnimatePresence>
    </>
  )
}
