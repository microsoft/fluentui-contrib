import * as React from 'react';
import { render, screen } from '@testing-library/react';
import { Radio, RadioGroup } from '@fluentui/react-components';
import { KeyboardKey } from '../types/Keys';
import { emitSyntheticGroupperMoveFocusEvent } from './GamepadEvents';

const pressA = () =>
  emitSyntheticGroupperMoveFocusEvent(KeyboardKey.Enter, document);

describe('A button on a radio', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('checks it, fires change once and keeps it checked', () => {
    const group = document.body.appendChild(document.createElement('div'));
    const radio = group.appendChild(document.createElement('input'));
    radio.type = 'radio';
    const onChange = jest.fn();
    group.addEventListener('change', onChange);
    radio.focus();

    pressA();

    expect(radio.checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);

    pressA();

    expect(radio.checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('calls onChange of a RadioGroup once and keeps the radio checked', () => {
    const onChange = jest.fn();
    render(
      React.createElement(
        RadioGroup,
        { onChange },
        React.createElement(Radio, { value: 'a', label: 'A' })
      )
    );
    const radio = screen.getByRole<HTMLInputElement>('radio');
    radio.focus();

    pressA();

    expect(radio.checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);

    pressA();

    expect(radio.checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
