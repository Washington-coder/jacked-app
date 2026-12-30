import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { rollDistance, toColumns, wrapDigit, type RollDirection } from './rolling'

/** Linhas da tira `digit-strip`: de 0 a 9 e o 0 repetido. */
const STRIP_LINES = 11

function Digit({ digit, direction }: { digit: number; direction: RollDirection }) {
  const reduced = useReducedMotion()
  // Uma casa que acabou de aparecer, como o 1 de "10", rola a partir do 0.
  const start = direction === 0 ? digit : 0
  const target = useRef(start)
  const position = useMotionValue(start)
  const y = useTransform(position, (value) => `${(-wrapDigit(value) / STRIP_LINES) * 100}%`)

  useEffect(() => {
    target.current += rollDistance(target.current, digit, direction)
    if (reduced) {
      position.jump(target.current)
      return
    }
    const controls = animate(position, target.current, {
      type: 'spring',
      visualDuration: 0.35,
      bounce: 0.2,
    })
    return () => controls.stop()
  }, [digit, direction, position, reduced])

  return (
    <>
      {/* Guarda o lugar e a linha de base do algarismo. */}
      <span className="invisible">{digit}</span>
      <span className="absolute inset-0 overflow-hidden mask-t-from-80% mask-b-from-90%">
        <motion.span style={{ y }} className="absolute inset-x-0 top-0 text-center digit-strip" />
      </span>
    </>
  )
}

interface RollingNumberProps {
  value: number
  format?: (value: number) => string
  className?: string
}

/**
 * Número que gira como uma roleta, casa por casa: sobe quando aumenta e desce quando diminui.
 * É o padrão do app para todo número mudado por botões de + e −.
 * O leitor de tela recebe só o valor final.
 */
export function RollingNumber({ value, format = formatNumber, className }: RollingNumberProps) {
  const [last, setLast] = useState<{ value: number; direction: RollDirection }>({
    value,
    direction: 0,
  })
  if (!Object.is(last.value, value)) setLast({ value, direction: value > last.value ? 1 : -1 })

  const text = format(value)
  return (
    <span className={cn('whitespace-nowrap tabular-nums', className)}>
      <span aria-hidden>
        <AnimatePresence initial={false}>
          {toColumns(text).map(({ key, char }) => (
            <motion.span
              key={key}
              className="relative inline-block"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 'auto', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/\d/.test(char) ? <Digit digit={Number(char)} direction={last.direction} /> : char}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
      <span className="sr-only">{text}</span>
    </span>
  )
}
