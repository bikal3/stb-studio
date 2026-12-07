/**
 * The four-petal star from the STB monogram: long petals top and bottom,
 * shorter ones either side, each tapering to a needle point. Drawn in a
 * 20 x 24 box centred on the origin so it can be dropped into other SVGs.
 */
export const LOGO_STAR_PATH =
  'M0 -0.6 L3.1 -5.2 C1.7 -7.2 0.7 -9.3 0 -12 C-0.7 -9.3 -1.7 -7.2 -3.1 -5.2 Z' +
  'M0 0.6 L3.1 5.2 C1.7 7.2 0.7 9.3 0 12 C-0.7 9.3 -1.7 7.2 -3.1 5.2 Z' +
  'M0.6 0 L4.6 -2.9 C6.4 -1.6 8.1 -0.6 10 0 C8.1 0.6 6.4 1.6 4.6 2.9 Z' +
  'M-0.6 0 L-4.6 -2.9 C-6.4 -1.6 -8.1 -0.6 -10 0 C-8.1 0.6 -6.4 1.6 -4.6 2.9 Z'

type Props = { className?: string; style?: React.CSSProperties }

export default function LogoStar({ className = '', style }: Props) {
  return (
    <svg viewBox="-10 -12 20 24" fill="currentColor" aria-hidden="true" className={className} style={style}>
      <path d={LOGO_STAR_PATH} />
    </svg>
  )
}
