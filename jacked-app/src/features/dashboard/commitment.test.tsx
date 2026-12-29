import { render, screen } from '@testing-library/react'
import type { Dashboard } from '@/api/types'
import { CommitmentCard } from './CommitmentCard'

type Commitment = Dashboard['commitment']

const commitment = (percents: (number | null)[], percent: number | null): Commitment => ({
  percent,
  weeks: [],
  items: (['training', 'body', 'diet', 'cardio'] as const).map((key, index) => ({
    key,
    done: 0,
    expected: 0,
    percent: percents[index] ?? null,
  })),
})

describe('comprometimento', () => {
  it('mostra o total e a porcentagem de cada item', () => {
    render(<CommitmentCard commitment={commitment([94, 90, 82, 75], 85)} />)
    expect(screen.getByText('85%', { selector: '.sr-only' })).toBeInTheDocument()
    const items = screen.getAllByRole('listitem').map((item) => item.textContent)
    expect(items).toEqual(['94%Treino', '90%Corpo todo', '82%Dieta', '75%Cardio'])
  })

  it('explica quando ainda não há uma semana completa', () => {
    render(<CommitmentCard commitment={commitment([], null)} />)
    expect(screen.getByText('aparece depois da primeira semana completa')).toBeInTheDocument()
    expect(screen.getAllByText('–')).toHaveLength(5)
  })
})
