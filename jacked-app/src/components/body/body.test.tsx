import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MUSCLE_GROUPS } from '@/lib/muscles'
import { BodyPair } from './BodyPair'
import { BODY_PARTS } from './bodyParts'

it('todo grupo muscular aparece no desenho do corpo', () => {
  const drawn = new Set([...BODY_PARTS.front, ...BODY_PARTS.back].map((part) => part.group))

  expect(MUSCLE_GROUPS.filter((group) => !drawn.has(group))).toEqual([])
})

it('o antebraço pode ser tocado de frente e de costas', async () => {
  const user = userEvent.setup()
  const onSelect = vi.fn()
  render(<BodyPair active={new Set(['antebraco'])} onSelect={onSelect} />)

  for (const name of [/^Frente: antebraço/, /^Costas: antebraço/]) {
    const forearm = screen.getByRole('img', { name }).querySelector('[data-group="antebraco"]')
    if (!forearm) throw new Error('O desenho não tem o antebraço')
    await user.click(forearm)
  }

  expect(onSelect.mock.calls).toEqual([['antebraco'], ['antebraco']])
})
