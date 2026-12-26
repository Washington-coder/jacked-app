const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const load = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })
const list = new Intl.ListFormat('pt-BR', { type: 'conjunction' })

const withMinus = (text: string) => text.replace('-', '−')

/** 1424 → "1.424", 62.5 → "62,5" */
export const formatNumber = (value: number) => withMinus(decimal.format(value))

/** Carga em kg, com até duas casas (anilhas de 1,25 kg de cada lado). */
export const formatKg = (value: number) => withMinus(load.format(value))

/** Com o sinal na frente: "+12", "−3,5" e "0" */
export const formatSigned = (value: number) => (value > 0 ? '+' : '') + formatNumber(value)

export const plural = (count: number, one: string, many: string) => (count === 1 ? one : many)

/** ["peito", "costas", "ombros"] → "peito, costas e ombros" */
export const joinList = (items: string[]) => list.format(items)

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** Sem acentos e em minúsculas, para pesquisar. */
export const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

/** 95 → "1:35" */
export const formatClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** Só os dígitos do que a pessoa digitou. Vazio vira 0. */
export const parseDigits = (text: string) => Number.parseInt(text.replace(/\D/g, ''), 10) || 0
