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
      className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_50%_58%,rgb(27_74_46/0.55),transparent_62%)] pt-28 pb-[clamp(4rem,8vw,6.5rem)] sm:pt-32"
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
        {/* No entrance animation here: it would open a stacking context and
            stop the logo's black square blending into the page. */}
        <div className="flex items-center gap-5">
          <span aria-hidden="true" className="h-px w-12 bg-linear-to-l from-gold/70 to-transparent sm:w-24" />
          <span className="relative block h-20 w-20">
            <Image
              src="/images/logo-main.png"
              alt="STB Studio"
              fill
              sizes="80px"
              className="object-cover mix-blend-lighten"
            />
          </span>
          <span aria-hidden="true" className="h-px w-12 bg-linear-to-r from-gold/70 to-transparent sm:w-24" />
        </div>
        <p className="mt-2 animate-rise text-eyebrow font-sans font-medium uppercase text-mist [animation-delay:80ms]">
          Studio
        </p>
        <h1 className="mt-5 flex animate-rise items-center gap-3 text-center font-serif text-[clamp(1.05rem,0.9rem+1.5vw,2rem)] font-light uppercase tracking-[0.2em] text-gold [animation-delay:160ms] sm:gap-4">
          <LogoStar className="h-[0.85em] w-[0.7em] shrink-0" />
          Wheel of Fortune
          <LogoStar className="h-[0.85em] w-[0.7em] shrink-0" />
        </h1>

        <div className="mt-4 w-full animate-rise [animation-delay:260ms]">
          <SpinWheel />
        </div>
      </Container>
    </Section>
  )
}
