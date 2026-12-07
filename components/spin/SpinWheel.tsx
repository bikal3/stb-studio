'use client'

import { useRef, useState, useSyncExternalStore } from 'react'
import { buttonClasses, ButtonArrow } from '@/components/ui/Button'
import LogoStar, { LOGO_STAR_PATH } from '@/components/ui/LogoStar'
import { whatsappUrl } from '@/lib/links'
import { PRIZES, pickPrizeIndex, landingRotation, type Prize } from '@/lib/wheel'

const SEG = 360 / PRIZES.length
const R = 182 // segment radius, in the shared -215..215 viewBox
// Labels stay upright while the disc turns, so each one sweeps every angle
// inside its slice. They sit where the slice's largest inscribed circle is
// centred: r = R / (1 + sin(SEG / 2)).
const LABEL_R = Math.round(R / (1 + Math.sin((SEG * Math.PI) / 360)))
const STORAGE_KEY = 'stb-wheel-result'
// Shared by the disc and every label's counter-rotation, so the two cancel
// out frame for frame and the text never tips over mid-spin.
// Two chasing arrows (Lucide's refresh-cw, ISC), drawn in gold so Spin Again
// matches the monogram stars instead of using a blue emoji. 24 x 24 box.
const REPEAT_PATH =
  'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5' +
  'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5'
const SPIN_TRANSITION = 'transform 6s cubic-bezier(0.15, 0.7, 0.1, 1)'

const point = (deg: number, r: number) => {
  const rad = (deg * Math.PI) / 180
  return `${(r * Math.sin(rad)).toFixed(2)} ${(-r * Math.cos(rad)).toFixed(2)}`
}

const segmentPath = (i: number) =>
  `M0 0 L${point(i * SEG - SEG / 2, R)} A${R} ${R} 0 0 1 ${point(i * SEG + SEG / 2, R)} Z`

// ponytail: one spin per browser via localStorage, so clearing site data
// buys a respin. Fine while the studio checks each claim on WhatsApp; needs
// a server-side record if prizes get redeemed without a human in the loop.
const noopSubscribe = () => () => {}
function readSaved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function SegmentLabel({ prize, index, rotation }: { prize: Prize; index: number; rotation: number }) {
  const rows = [
    ...prize.lines.map((l) => ({ ...l, h: l.big ? 22 : 15 })),
    ...(prize.glyph ? [{ text: prize.glyph, big: false, h: 19, glyph: true }] : []),
  ]
  const height = rows.reduce((s, r) => s + r.h, 0)
  let y = -height / 2
  const angle = index * SEG

  // Out to the segment's middle, then turned back so the label sits upright.
  // The inner group undoes the disc's own rotation around the label's centre,
  // which keeps the text upright while spinning and wherever it lands.
  return (
    <g transform={`rotate(${angle}) translate(0 -${LABEL_R}) rotate(${-angle})`} textAnchor="middle">
      <g style={{ transform: `rotate(${-rotation}deg)`, transition: SPIN_TRANSITION }}>
        {rows.map((row, k) => {
          y += row.h
          const isGlyph = 'glyph' in row
          if (isGlyph && row.text === 'star') {
            return (
              <path
                key={k}
                d={LOGO_STAR_PATH}
                transform={`translate(0 ${y - row.h / 2}) scale(0.6)`}
                fill="var(--color-gold)"
              />
            )
          }
          if (isGlyph && row.text === 'repeat') {
            return (
              <path
                key={k}
                d={REPEAT_PATH}
                transform={`translate(0 ${y - row.h / 2}) scale(0.72) translate(-12 -12)`}
                fill="none"
                stroke="var(--color-gold)"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )
          }
          return (
            <text
              key={k}
              y={y - row.h * 0.25}
              className="font-serif"
              fontSize={isGlyph ? 15 : row.big ? 20 : 12.5}
              fontWeight={row.big ? 600 : 400}
              fill={isGlyph || (prize.id === 'bogo' && row.big) ? 'var(--color-gold)' : 'var(--color-cream)'}
            >
              {row.text}
            </text>
          )
        })}
      </g>
    </g>
  )
}

export default function SpinWheel() {
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [landed, setLanded] = useState<Prize | null>(null)
  // Bumped each time someone who has already spun taps SPIN; it re-keys
  // the notice above the wheel so its entrance animation replays.
  const [tries, setTries] = useState(0)
  const pending = useRef(0)

  const savedId = useSyncExternalStore(noopSubscribe, readSaved, () => null)
  const saved = PRIZES.find((p) => p.id === savedId) ?? null
  const shown = landed ?? saved
  const done = shown !== null && shown.kind !== 'retry'

  function spin() {
    if (spinning) return
    if (done) {
      setTries((n) => n + 1)
      return
    }
    pending.current = pickPrizeIndex(PRIZES)
    const jitter = (Math.random() - 0.5) * SEG * 0.7
    setRotation((r) => landingRotation(r, pending.current, PRIZES.length, jitter))
    setSpinning(true)
    setLanded(null)
  }

  function onSpinEnd(e: React.TransitionEvent) {
    if (e.target !== e.currentTarget) return
    const prize = PRIZES[pending.current]
    setSpinning(false)
    setLanded(prize)
    if (prize.kind !== 'retry') {
      try {
        localStorage.setItem(STORAGE_KEY, prize.id)
      } catch {}
    }
  }

  return (
    <div className="flex flex-col items-center">
      {/* On phones the wheel is capped by the screen's height as well as its
          width, so the whole game fits without scrolling. --spin-chrome (set
          on the page) is everything stacked above and below it. */}
      <div className="@container relative aspect-square w-[min(100%,30rem,calc(100svh-var(--spin-chrome,0rem)))]">
        {/* Floats over the top of the wheel rather than taking a row of its
            own, then fades away so the pointer shows again. */}
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-x-0 top-[6%] z-10 flex justify-center px-2"
        >
          {tries > 0 && (
            <p
              key={tries}
              className="flex animate-toast items-center gap-2.5 rounded-full border border-gold/50 bg-ink/90 px-4 py-2 text-center font-sans text-[0.8125rem] whitespace-nowrap text-cream shadow-[0_0_30px_rgba(217,181,108,0.25)] backdrop-blur-sm"
            >
              <LogoStar className="h-3.5 w-3 shrink-0 text-gold" />
              Already spun. One spin per person.
              <LogoStar className="h-3.5 w-3 shrink-0 text-gold" />
            </p>
          )}
        </div>

        {/* Rotating disc */}
        <svg
          viewBox="-215 -215 430 430"
          className="absolute inset-0 h-full w-full"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: SPIN_TRANSITION,
          }}
          onTransitionEnd={onSpinEnd}
          aria-hidden="true"
        >
          {PRIZES.map((p, i) => (
            <path
              key={p.id}
              d={segmentPath(i)}
              fill={i % 2 === 0 ? 'var(--color-jade)' : 'var(--color-ink)'}
              stroke="var(--color-gold)"
              strokeOpacity={0.55}
              strokeWidth={1.5}
            />
          ))}
          {PRIZES.map((p, i) => (
            <SegmentLabel key={p.id} prize={p} index={i} rotation={rotation} />
          ))}
        </svg>

        {/* Static rim, bulbs and pointer */}
        <svg
          viewBox="-215 -215 430 430"
          className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_0_24px_rgba(217,181,108,0.35)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wheel-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f6dd96" />
              <stop offset="0.5" stopColor="#b8893a" />
              <stop offset="1" stopColor="#f0d48a" />
            </linearGradient>
          </defs>
          <circle r={R + 9} fill="none" stroke="url(#wheel-gold)" strokeWidth={18} />
          {Array.from({ length: 24 }, (_, i) => (
            <circle
              key={i}
              cx={((R + 9) * Math.sin((i * 15 * Math.PI) / 180)).toFixed(2)}
              cy={(-(R + 9) * Math.cos((i * 15 * Math.PI) / 180)).toFixed(2)}
              r={3.6}
              fill="#fff6d8"
              className={i % 2 ? 'animate-twinkle' : 'animate-twinkle [animation-delay:0.8s]'}
            />
          ))}
          <path
            d="M0 -168 C -8 -182 -20 -192 -20 -202 A 20 20 0 0 1 20 -202 C 20 -192 8 -182 0 -168 Z"
            fill="url(#wheel-gold)"
            stroke="#7a5a22"
            strokeWidth={1}
          />
          <path d={LOGO_STAR_PATH} transform="translate(0 -199) scale(0.62)" fill="#fff6d8" />
        </svg>

        <button
          type="button"
          onClick={spin}
          disabled={spinning}
          aria-disabled={done || undefined}
          className="absolute top-1/2 left-1/2 flex aspect-square w-[22%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-[0.15em] rounded-full border-2 border-[#7a5a22] bg-[radial-gradient(circle_at_35%_30%,#f9e3a3,#c9a050_60%,#9a7330)] font-serif text-[5.4cqw] font-semibold tracking-wide text-ink shadow-[0_0_20px_rgba(217,181,108,0.5)] transition-transform duration-300 ease-soft hover:scale-105 disabled:cursor-wait disabled:hover:scale-100 aria-disabled:opacity-80"
        >
          <span className="leading-none">{spinning ? '…' : 'SPIN'}</span>
          <LogoStar className="h-[0.55em] w-[0.45em] text-ink/80" />
        </button>
      </div>

      <div aria-live="polite" className="mt-3 min-h-[6.25rem] max-w-md text-center sm:mt-10 sm:min-h-32">
        {shown?.kind === 'win' && (
          <>
            <p className="text-eyebrow font-sans font-medium uppercase text-gold">You won</p>
            <p className="mt-1.5 font-serif text-h3 font-light text-balance sm:mt-3 sm:text-h2">
              {shown.name}
            </p>
            <p className="mt-4 hidden font-sans text-[0.9375rem] text-mist sm:block">
              Send it to the studio on WhatsApp to claim. One spin per person.
            </p>
            <a
              href={whatsappUrl(`Hi STB Studio! I spun the Wheel of Fortune and won ${shown.name}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({ variant: 'solid-light', className: 'mt-3 py-3 sm:mt-6' })}
            >
              Claim on WhatsApp
              <ButtonArrow />
            </a>
          </>
        )}
        {shown?.kind === 'retry' && (
          <p className="font-serif text-h3 font-light">Lucky you. Spin again!</p>
        )}
        {shown?.kind === 'lose' && (
          <>
            <p className="font-serif text-h3 font-light">Oops, not this time.</p>
            <p className="mt-2 font-sans text-[0.9375rem] text-mist sm:mt-3">
              Thanks for playing. Your next tattoo is still waiting.
            </p>
          </>
        )}
        {!shown && !spinning && (
          <p className="font-sans text-[0.9375rem] text-mist">Tap SPIN to try your luck.</p>
        )}
      </div>
    </div>
  )
}
