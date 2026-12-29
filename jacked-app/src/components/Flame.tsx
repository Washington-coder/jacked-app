import { AnimatedNumber } from './ui/AnimatedNumber'

const LAYERS = [
  {
    className: 'fill-flame-outer stroke-flame-outer',
    d: 'M54 1C56 13 64 20 70 29C72 26 73 22 72 17C82 27 88 41 88 55C88 76 71 89 50 89C29 89 12 76 12 56C12 43 19 35 21 21C27 25 31 30 33 36C40 28 45 15 54 1Z',
  },
  {
    className: 'fill-flame-inner stroke-flame-inner [animation-duration:0.8s]',
    d: 'M53 27C55 37 63 42 68 49C70 47 71 45 71 42C76 48 78 54 78 61C78 76 66 86 50 86C34 86 22 76 22 62C22 54 26 49 28 42C32 45 34 48 36 51C44 46 49 38 53 27Z',
  },
]

/** Fogo animado com o número de treinos seguidos no centro. */
export function Flame({ count }: { count: number }) {
  return (
    <div className="relative mx-auto h-[216px] w-[240px]">
      <svg viewBox="0 0 100 90" aria-hidden className="absolute inset-0 size-full overflow-visible">
        {LAYERS.map(({ className, d }) => (
          <path
            key={d}
            d={d}
            strokeWidth={2}
            strokeLinejoin="round"
            className={`origin-[50%_100%] animate-flame [transform-box:fill-box] ${className}`}
          />
        ))}
      </svg>
      <span className="absolute inset-x-0 top-[74%] -translate-y-1/2 text-center display text-[84px] leading-none text-white">
        <AnimatedNumber value={count} />
      </span>
    </div>
  )
}
