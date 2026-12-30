import { ChartLine, Dumbbell, House, Utensils } from 'lucide-react'
import { matchPath, NavLink, useLocation } from 'react-router'
import { cn } from '@/lib/cn'

const LINKS = [
  { to: '/', label: 'Início', icon: House },
  { to: '/treino', label: 'Treinos', icon: Dumbbell },
  { to: '/evolucao', label: 'Evolução', icon: ChartLine },
  { to: '/dieta', label: 'Dieta', icon: Utensils },
]

export function BottomNav() {
  const { pathname } = useLocation()
  const active = LINKS.findIndex(({ to }) => matchPath(to, pathname))
  return (
    <nav
      aria-label="Principal"
      className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 mx-4 mt-auto flex rounded-3xl border border-divider bg-card p-1.5"
    >
      {/* Um destaque só, que desliza em % da própria largura até a aba aberta. */}
      <span
        aria-hidden
        style={{ transform: `translateX(${active * 100}%)` }}
        className="absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/4)] rounded-[18px] bg-inner transition-transform duration-400 ease-in-out"
      />
      {LINKS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            cn(
              'relative flex min-h-17 min-w-0 flex-1 flex-col items-center justify-center gap-1.5 rounded-[18px] text-[13px] leading-4 font-semibold transition-colors duration-400',
              isActive ? 'text-link' : 'text-muted hover:text-ink',
            )
          }
        >
          <Icon aria-hidden className="size-6" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
