import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { QuantityStepper } from './QuantityStepper';

function Harness({ max = 5, start = 1 }: { max?: number; start?: number }) {
  const [value, setValue] = useState(start);
  return <QuantityStepper value={value} max={max} onChange={setValue} />;
}

describe('<QuantityStepper>', () => {
  it('increments and decrements within bounds', async () => {
    render(<Harness max={3} />);
    const input = screen.getByRole('spinbutton');
    const minus = screen.getByRole('button', { name: 'Decrease quantity' });
    const plus = screen.getByRole('button', { name: 'Increase quantity' });

    expect(minus).toBeDisabled();
    await userEvent.click(plus);
    await userEvent.click(plus);
    expect(input).toHaveValue(3);
    expect(plus).toBeDisabled();
    await userEvent.click(minus);
    expect(input).toHaveValue(2);
  });

  it('clamps typed values to the allowed range', () => {
    render(<Harness max={4} />);
    const input = screen.getByRole('spinbutton');
    fireEvent.change(input, { target: { value: '99' } });
    expect(input).toHaveValue(4);
    fireEvent.change(input, { target: { value: '0' } });
    expect(input).toHaveValue(1);
  });
});
