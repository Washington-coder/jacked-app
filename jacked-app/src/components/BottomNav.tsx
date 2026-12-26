import { ChartLine, Dumbbell, House, Utensils } from 'lucide-react'
import { motion } from 'motion/react'
import { NavLink } from 'react-router'
import { cn } from '@/lib/cn'

const LINKS = [
  { to: '/', label: 'Início', icon: House },
  { to: '/treino', label: 'Treinos', icon: Dumbbell },
  { to: '/evolucao', label: 'Evolução', icon: ChartLine },
  { to: '/dieta', label: 'Dieta', icon: Utensils },
]

export function BottomNav() {
  return (
    <nav
      aria-label="Principal"
      className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 mx-4 mt-auto flex rounded-2xl border border-divider bg-card p-1.5"
    >
      {LINKS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            cn(
              'relative flex min-h-13 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[13px] font-semibold transition-colors',
              isActive ? 'text-link' : 'text-muted hover:text-ink',
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="nav"
                  className="absolute inset-0 rounded-xl bg-inner"
                  transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}
                />
              )}
              <Icon aria-hidden className="relative size-[22px]" />
              <span className="relative">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
