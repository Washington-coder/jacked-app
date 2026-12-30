import { AnimatedNumber } from './ui/AnimatedNumber'

const LAYERS = [
  {
    className: 'fill-flame-1 [animation-direction:alternate-reverse] [animation-duration:1.6s]',
    d: 'M50 2C54 14 62 22 68 32C70 28 71 24 71 19C80 30 86 42 86 56C86 76 70 88 50 88C30 88 14 76 14 57C14 44 21 36 25 23C30 29 33 34 37 36C38 22 43 12 50 2Z',
  },
  {
    className: 'fill-flame-2',
    d: 'M50 18C54 30 74 40 74 60C74 77 63 86 50 86C37 86 26 77 26 61C26 50 32 44 36 35C39 42 42 45 45 46C44 36 46 26 50 18Z',
  },
  {
    className: 'fill-flame-3 [animation-duration:0.7s]',
    d: 'M51 36C55 46 67 51 67 66C67 78 60 84 50 84C40 84 33 78 33 67C33 57 38 53 41 47C43 52 46 54 48 54C47 48 49 41 51 36Z',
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
            className={`origin-[50%_100%] animate-flame [transform-box:fill-box] ${className}`}
          />
        ))}
      </svg>
      <span className="absolute inset-x-0 top-[71%] -translate-y-1/2 text-center display text-[92px] leading-none text-white [-webkit-text-stroke:5px_rgb(29_32_39/0.7)] [paint-order:stroke_fill]">
        <AnimatedNumber value={count} />
      </span>
    </div>
  )
}
