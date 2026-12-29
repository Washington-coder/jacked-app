import { AnimatedNumber } from './ui/AnimatedNumber'

const SHAPE =
  'M53 3C57 22 84 33 84 58C84 76 69 88 50 88C31 88 16 76 16 58C16 46 22 38 29 31C31 38 34 42 39 43C37 27 42 12 53 3Z'

/** Fogo animado com o número de treinos seguidos no centro. */
export function Flame({ count }: { count: number }) {
  return (
    <div className="relative mx-auto h-[216px] w-[240px]">
      <svg viewBox="0 0 100 90" aria-hidden className="absolute inset-0 size-full overflow-visible">
        <path
          d={SHAPE}
          strokeWidth={3}
          strokeLinejoin="round"
          className="origin-[50%_100%] animate-flame fill-flame stroke-flame [transform-box:fill-box]"
        />
      </svg>
      <span className="absolute inset-x-0 top-[68%] -translate-y-1/2 text-center display text-[92px] leading-none text-white">
        <AnimatedNumber value={count} />
      </span>
    </div>
  )
}
