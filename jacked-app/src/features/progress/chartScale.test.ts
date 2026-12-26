import { buildScale, nearestIndex } from './chartScale'

const SIZE = { width: 330, height: 170, left: 40, right: 12, y: 14 }

describe('buildScale', () => {
  it('coloca o período inteiro na largura e usa números redondos', () => {
    const points = [
      { date: '2026-12-01', value: 41 },
      { date: '2026-12-11', value: 58 },
    ]

    const scale = buildScale(points, '2026-12-01', '2026-12-11', SIZE)

    expect(scale.ticks).toEqual([40, 50, 60])
    expect(scale.x('2026-12-01')).toBe(40)
    expect(scale.x('2026-12-11')).toBe(318)
    expect(scale.y(40)).toBe(156)
    expect(scale.y(60)).toBe(14)
  })

  it('funciona com um ponto só e com valores iguais', () => {
    const scale = buildScale([{ date: '2026-12-01', value: 0 }], '2026-12-01', '2026-12-01', SIZE)

    expect(scale.y(0)).toBeGreaterThan(0)
    expect(Number.isFinite(scale.x('2026-12-01'))).toBe(true)
  })
})

it('nearestIndex escolhe o ponto mais perto do toque', () => {
  expect(nearestIndex([40, 100, 300], 80)).toBe(1)
  expect(nearestIndex([40, 100, 300], 999)).toBe(2)
})
