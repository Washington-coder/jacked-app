import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { formatKg } from '@/lib/format'
import { rollDistance, toColumns } from './rolling'
import { RollingNumber } from './RollingNumber'
import { NumberField, Stepper } from './Stepper'

describe('roleta', () => {
  it('gira no sentido da mudança, mesmo ao passar do 9 para o 0', () => {
    expect(rollDistance(9, 0, 1)).toBe(1)
    expect(rollDistance(0, 9, -1)).toBe(-1)
    expect(rollDistance(2, 5, 1)).toBe(3)
    expect(rollDistance(5, 2, -1)).toBe(-3)
    expect(rollDistance(4, 4, 1)).toBe(0)
    // A posição acumula voltas: 19 também mostra o 9.
    expect(rollDistance(19, 0, 1)).toBe(1)
    expect(rollDistance(-1, 8, -1)).toBe(-1)
  })

  it('mantém a casa de cada algarismo quando o número ganha dígitos', () => {
    const keyOf = (text: string, char: string) =>
      toColumns(text).find((column) => column.char === char)?.key
    expect(keyOf('97,5', '7')).toBe(keyOf('123', '3'))
    expect(keyOf('42,5', '2')).toBe(keyOf('45', '5'))
    expect(toColumns('122,5').map(({ char }) => char)).toEqual(['1', '2', '2', ',', '5'])
  })

  it('entrega o valor final ao leitor de tela', () => {
    const { rerender } = render(<RollingNumber value={40} format={formatKg} />)
    expect(screen.getByText('40')).toBeInTheDocument()

    rerender(<RollingNumber value={42.5} format={formatKg} />)
    expect(screen.getByText('42,5')).toBeInTheDocument()
  })
})

describe('campo com botões', () => {
  function Age() {
    const [age, setAge] = useState(29)
    return (
      <Stepper name="idade" onDown={() => setAge(age - 1)} onUp={() => setAge(age + 1)}>
        <NumberField label="Idade" digits={2} unit="anos" value={age} onChange={setAge} />
      </Stepper>
    )
  }

  it('mostra a roleta nos botões e o texto do campo na digitação', async () => {
    const user = userEvent.setup()
    render(<Age />)
    const input = screen.getByRole('textbox', { name: 'Idade' })
    expect(input).toHaveClass('text-transparent')

    await user.click(screen.getByRole('button', { name: 'Aumentar idade' }))
    expect(input).toHaveValue('30')

    await user.clear(input)
    await user.type(input, '41')
    expect(input).toHaveValue('41')
    expect(input).not.toHaveClass('text-transparent')

    await user.click(screen.getByRole('button', { name: 'Diminuir idade' }))
    expect(input).toHaveValue('40')
    expect(input).toHaveClass('text-transparent')
  })
})
