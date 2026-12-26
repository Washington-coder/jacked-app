import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { formatNumber } from '@/lib/format'

interface AnimatedNumberProps {
  value: number
  format?: (value: number) => string
}

/** Número que conta até o novo valor. O leitor de tela recebe só o valor final. */
export function AnimatedNumber({ value, format = formatNumber }: AnimatedNumberProps) {
  const element = useRef<HTMLSpanElement>(null)
  const current = useRef(0)
  const formatRef = useRef(format)
  const reduced = useReducedMotion()

  useEffect(() => {
    formatRef.current = format
  }, [format])

  useEffect(() => {
    const isWhole = Number.isInteger(value)
    const show = (latest: number) => {
      current.current = latest
      if (element.current) {
        element.current.textContent = formatRef.current(isWhole ? Math.round(latest) : latest)
      }
    }
    if (reduced) {
      show(value)
      return
    }
    const controls = animate(current.current, value, {
      duration: 0.6,
      ease: 'easeOut',
      onUpdate: show,
      onComplete: () => show(value),
    })
    return () => controls.stop()
  }, [value, reduced])

  return (
    <>
      <span ref={element} aria-hidden>
        {format(value)}
      </span>
      <span className="sr-only">{format(value)}</span>
    </>
  )
}
