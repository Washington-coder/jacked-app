/** Segunda primeiro, na mesma ordem da API (0 = segunda). */
export const WEEKDAYS = [
  { short: 'Seg', long: 'segunda' },
  { short: 'Ter', long: 'terça' },
  { short: 'Qua', long: 'quarta' },
  { short: 'Qui', long: 'quinta' },
  { short: 'Sex', long: 'sexta' },
  { short: 'Sáb', long: 'sábado' },
  { short: 'Dom', long: 'domingo' },
] as const

/** Lê "2026-12-17" como um dia local. `new Date(iso)` usaria UTC e voltaria um dia no Brasil. */
export function parseDay(iso: string): Date {
  const [year = 0, month = 1, day = 1] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/** O dia de hoje no fuso do aparelho, o mesmo que a API recebe. */
export function todayIso(now = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function weekdayOf(iso: string) {
  const index = (parseDay(iso).getDay() + 6) % 7
  return WEEKDAYS[index] ?? WEEKDAYS[0]
}

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat('pt-BR', options)
  return (iso: string) => formatter.format(parseDay(iso))
}

/** 17/12 */
export const shortDate = (iso: string) => {
  const day = parseDay(iso)
  return `${day.getDate()}/${day.getMonth() + 1}`
}

/** 17/12/26 */
export const shortDateWithYear = (iso: string) =>
  `${shortDate(iso)}/${String(parseDay(iso).getFullYear()).slice(2)}`

/** 17 de dezembro */
export const longDate = format({ day: 'numeric', month: 'long' })

/** 17 de dezembro de 2026 */
export const fullDate = format({ day: 'numeric', month: 'long', year: 'numeric' })

/** 17 dez 2026 */
export const compactDate = (iso: string) => {
  const month = format({ month: 'short' })(iso).replace('.', '')
  return `${parseDay(iso).getDate()} ${month} ${parseDay(iso).getFullYear()}`
}

/** quinta-feira, 17 de dezembro */
export const weekdayDate = format({ weekday: 'long', day: 'numeric', month: 'long' })

export function daysBetween(from: string, to: string) {
  return Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000)
}

/** "hoje", "amanhã" ou o nome do dia da semana. */
export function relativeDay(iso: string, today: string) {
  const distance = daysBetween(today, iso)
  if (distance === 0) return 'hoje'
  if (distance === 1) return 'amanhã'
  return weekdayOf(iso).long
}

/** Horário de um instante, no fuso da pessoa: 12:30 */
export const timeOf = (instant: string) =>
  new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(instant))
