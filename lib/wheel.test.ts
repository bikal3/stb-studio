import { PRIZES, pickPrizeIndex, landingRotation } from './wheel'

describe('pickPrizeIndex', () => {
  it('maps the roll onto cumulative weights', () => {
    expect(pickPrizeIndex(PRIZES, 0)).toBe(0)
    expect(pickPrizeIndex(PRIZES, 0.0199)).toBe(0)
    expect(pickPrizeIndex(PRIZES, 0.02)).toBe(1)
    expect(pickPrizeIndex(PRIZES, 0.999)).toBe(PRIZES.length - 1)
  })

  it('has weights that sum to 100', () => {
    expect(PRIZES.reduce((s, p) => s + p.weight, 0)).toBe(100)
  })
})

describe('landingRotation', () => {
  it('lands every segment under the pointer, always spinning forward', () => {
    for (const previous of [0, 137, 2161, -40]) {
      for (let i = 0; i < 8; i++) {
        const next = landingRotation(previous, i, 8, 12)
        // The wheel's angle at the pointer is the segment centre plus the rotation.
        expect((((i * 45 + next - 12) % 360) + 360) % 360).toBeCloseTo(0)
        expect(next - previous).toBeGreaterThanOrEqual(6 * 360)
        expect(next - previous).toBeLessThan(7 * 360)
      }
    }
  })
})
