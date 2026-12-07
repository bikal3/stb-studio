import type { Metadata } from 'next'
import Image from 'next/image'
import Section from '@/components/ui/Section'
import Container from '@/components/ui/Container'
import LogoStar from '@/components/ui/LogoStar'
import SpinWheel from '@/components/spin/SpinWheel'

export const metadata: Metadata = {
  title: 'Wheel of Fortune',
  description: 'Spin the STB Studio wheel for a discount or a gift on your next tattoo.',
  alternates: { canonical: '/spin' },
}

// Scattered monogram stars behind the wheel: [left %, top %, size rem, delay s].
const SKY: [number, number, number, number][] = [
  [8, 14, 0.9, 0],
  [91, 10, 0.7, 1.1],
  [4, 46, 0.6, 0.5],
  [95, 40, 1, 0.2],
  [12, 78, 0.75, 1.4],
  [88, 72, 0.6, 0.8],
  [6, 30, 0.45, 1.8],
  [94, 22, 0.5, 0.3],
  [86, 92, 0.55, 1.2],
  [14, 95, 0.7, 0.6],
]

export default function SpinPage() {
  return (
    <Section
      surface="ink"
      size="none"
      className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_50%_58%,rgb(27_74_46/0.55),transparent_62%)] pt-[calc(var(--spacing-header)+0.75rem)] pb-4 [--spin-chrome:18.75rem] sm:pt-32 sm:pb-[clamp(4rem,8vw,6.5rem)] sm:[--spin-chrome:0rem] [@media(max-height:600px)]:[--spin-chrome:15.75rem] sm:[@media(max-height:600px)]:[--spin-chrome:0rem]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {SKY.map(([left, top, size, delay], i) => (
          <LogoStar
            key={i}
            className="absolute animate-twinkle text-gold/50"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: `${size * 0.83}rem`,
              height: `${size}rem`,
              animationDelay: `${delay}s`,
              animationDuration: `${2.4 + (i % 3) * 0.6}s`,
            }}
          />
        ))}
      </div>

      <Container width="narrow" className="flex flex-col items-center">
        {/* Phones get a compact lockup (no STUDIO line, smaller mark, and no
            mark at all on short screens like the iPhone SE) so the wheel and
            its result share one screen. */}
        <div className="flex animate-rise items-center gap-4 sm:gap-5 max-sm:[@media(max-height:600px)]:hidden">
          <span aria-hidden="true" className="h-px w-12 bg-linear-to-l from-gold/70 to-transparent sm:w-24" />
          <span className="relative block h-12 w-12 sm:h-20 sm:w-20">
            <Image
              src="/images/logo-mark.png"
              alt="STB Studio"
              fill
              sizes="80px"
              className="object-contain"
            />
          </span>
          <span aria-hidden="true" className="h-px w-12 bg-linear-to-r from-gold/70 to-transparent sm:w-24" />
        </div>
        <p className="mt-2 hidden animate-rise text-eyebrow sm:block font-sans font-medium uppercase text-mist [animation-delay:80ms]">
          Studio
        </p>
        <h1 className="mt-2 flex animate-rise items-center gap-3 text-center font-serif text-[clamp(1.05rem,0.9rem+1.5vw,2rem)] font-light uppercase tracking-[0.2em] text-gold [animation-delay:160ms] sm:mt-5 sm:gap-4">
          <LogoStar className="h-[0.85em] w-[0.7em] shrink-0" />
          Wheel of Fortune
          <LogoStar className="h-[0.85em] w-[0.7em] shrink-0" />
        </h1>

        <div className="mt-3 w-full animate-rise [animation-delay:260ms] sm:mt-6">
          <SpinWheel />
        </div>
      </Container>
    </Section>
  )
}
