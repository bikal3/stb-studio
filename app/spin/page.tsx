import type { Metadata } from 'next'
import Image from 'next/image'
import Section from '@/components/ui/Section'
import Container from '@/components/ui/Container'
import SpinWheel from '@/components/spin/SpinWheel'

export const metadata: Metadata = {
  title: 'Wheel of Fortune',
  description: 'Spin the STB Studio wheel for a discount or a gift on your next tattoo.',
  alternates: { canonical: '/spin' },
}

export default function SpinPage() {
  return (
    <Section
      surface="ink"
      size="none"
      className="bg-[radial-gradient(ellipse_at_50%_55%,rgb(27_74_46/0.45),transparent_65%)] pt-28 pb-[clamp(4rem,8vw,6.5rem)] sm:pt-32"
    >
      <Container width="narrow" className="flex flex-col items-center">
        <span className="relative block h-20 w-20">
          <Image src="/images/logo-main.png" alt="STB Studio" fill sizes="80px" className="object-cover mix-blend-lighten" />
        </span>
        <p className="mt-2 text-eyebrow font-sans font-medium uppercase text-mist">Studio</p>
        <h1 className="mt-5 flex items-center gap-4 font-serif text-[clamp(1.05rem,0.9rem+1.5vw,2rem)] font-light uppercase tracking-[0.2em] text-gold">
          <span aria-hidden="true">✦</span>
          Wheel of Fortune
          <span aria-hidden="true">✦</span>
        </h1>

        <div className="mt-10 w-full">
          <SpinWheel />
        </div>
      </Container>
    </Section>
  )
}
