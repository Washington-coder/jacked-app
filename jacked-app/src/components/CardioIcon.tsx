import { Activity } from 'lucide-react'

/** Traços próprios, no mesmo estilo dos ícones do Lucide. */
const PATHS: Record<string, string> = {
  'corrida-na-esteira':
    'M15 4.5a1.3 1.3 0 11.01 0M6 10l3.5-2.5 4 1-2.5 5 3.5 2.5-1 5M11 13.5L9.5 17H5M13.5 8.5l2 3H19',
  caminhada:
    'M13 4.5a1.3 1.3 0 11.01 0M12.5 8l-1 6 3 3 1 4M11.5 14L9 21M12.5 8L9 10v3.5M12.5 8l2 3 2.5 1',
  bicicleta:
    'M5.5 19a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM18.5 19a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM5.5 15.5L9 9h6.5l3 6.5M9 9l3 6.5 3.5-6.5L14.5 6H17M7.5 7H10',
  escada: 'M3 20h4.5v-4H12v-4h4.5V8H21V4',
  eliptico: 'M3 20h18M7 20l2.5-13M9.5 7L7 5M17 20L14.5 7M14.5 7L17 5M5 15.5h7M12 12.5h7',
  'pular-corda':
    'M12 5a1.3 1.3 0 11.01 0M12 8.5v6M12 14.5L10 19M12 14.5l2 4.5M12 9.5L7.5 12M12 9.5l4.5 2.5M7.5 12C1 3 6 2 12 2s11 1 4.5 10',
  remo: 'M3 19h18M7 9a1.3 1.3 0 11.01 0M7.5 11.5L6 16.5h5l4-3 3 3M7.5 12l6-.5 6.5-1.5',
  natacao:
    'M2.5 19c1.6 0 1.6-1 3.2-1s1.6 1 3.2 1 1.6-1 3.2-1 1.6 1 3.2 1 1.6-1 3.2-1 1.6 1 3.2 1M17.5 11a1.5 1.5 0 11.01 0M4 14.5l7-3.5-2.5-3.5L13 5.5l3 8',
}

export function CardioIcon({ slug, className }: { slug: string; className?: string }) {
  const path = PATHS[slug]
  if (!path) return <Activity aria-hidden className={className} />
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  )
}
