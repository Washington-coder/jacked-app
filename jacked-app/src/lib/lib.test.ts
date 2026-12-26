import { daysBetween, longDate, relativeDay, shortDate, todayIso, weekdayOf } from './dates'
import { formatClock, formatKg, formatNumber, formatSigned, joinList, normalize } from './format'
import { muscleText } from './muscles'

describe('format', () => {
  it('usa ponto no milhar, vírgula no decimal e o sinal de menos certo', () => {
    expect(formatNumber(1424)).toBe('1.424')
    expect(formatKg(61.25)).toBe('61,25')
    expect(formatSigned(3)).toBe('+3')
    expect(formatSigned(-3.5)).toBe('−3,5')
    expect(formatSigned(0)).toBe('0')
  })

  it('monta listas, relógio e texto de pesquisa', () => {
    expect(joinList(['peito', 'costas', 'ombros'])).toBe('peito, costas e ombros')
    expect(formatClock(65)).toBe('1:05')
    expect(normalize('  Tríceps ')).toBe('triceps')
    expect(muscleText(['quadriceps', 'gluteos', 'desconhecido'])).toBe('Quadríceps e glúteos')
  })
})

describe('dates', () => {
  it('lê a data da API como dia local, sem voltar um dia', () => {
    expect(shortDate('2026-12-07')).toBe('7/12')
    expect(longDate('2026-12-07')).toBe('7 de dezembro')
    expect(weekdayOf('2026-12-07').long).toBe('segunda')
    expect(weekdayOf('2026-12-13').long).toBe('domingo')
  })

  it('fala dos dias perto de hoje', () => {
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3)
    expect(relativeDay('2026-12-07', '2026-12-07')).toBe('hoje')
    expect(relativeDay('2026-12-08', '2026-12-07')).toBe('amanhã')
    expect(relativeDay('2026-12-10', '2026-12-07')).toBe('quinta')
    expect(todayIso(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})
