/** 1 quando o número sobe, -1 quando desce e 0 enquanto ele ainda não mudou. */
export type RollDirection = 1 | -1 | 0

interface Column {
  /** A casa do algarismo. Fica igual quando o número muda, para só ele rolar. */
  key: string
  char: string
}

/** Separa "122,5" em casas, contadas a partir da vírgula para os dois lados. */
export function toColumns(text: string): Column[] {
  const [whole = '', decimals] = text.split(',')
  const left = Array.from(whole, (char, index) => ({
    key: `inteiro-${whole.length - index}`,
    char,
  }))
  if (decimals === undefined) return left
  const right = Array.from(decimals, (char, index) => ({ key: `decimal-${index}`, char }))
  return [...left, { key: 'virgula', char: ',' }, ...right]
}

/** Sempre de 0 a 10, mesmo com `value` negativo. */
export const wrapDigit = (value: number) => ((value % 10) + 10) % 10

/** Quantas casas a coluna anda. Subindo, o 9 passa para o 0 sem voltar pelo 8. */
export function rollDistance(from: number, to: number, direction: RollDirection) {
  return direction < 0 ? 0 - wrapDigit(from - to) : wrapDigit(to - from)
}
