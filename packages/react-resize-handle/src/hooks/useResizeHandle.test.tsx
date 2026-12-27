import { render, fireEvent } from '@testing-library/react';
import * as React from 'react';

import { useResizeHandle, UseResizeHandleParams } from './useResizeHandle';

const TestComponent = (
  props: Pick<UseResizeHandleParams, 'onDragStart' | 'onDragEnd' | 'onChange'>
) => {
  const { onChange, onDragStart, onDragEnd } = props;

  const { elementRef, handleRef, wrapperRef } = useResizeHandle({
    growDirection: 'end',
    variableName: '--width',

    onChange,
    onDragEnd,
    onDragStart,
  });

  return (
    <div ref={wrapperRef}>
      <div ref={elementRef} data-testid="element" />
      <div ref={handleRef} data-testid="handle" />
    </div>
  );
};

jest.useFakeTimers();

describe('useResizeHandle', () => {
  describe('events', () => {
    it('should call events in proper order', () => {
      const onChange = jest.fn();
      const onDragStart = jest.fn();
      const onDragEnd = jest.fn();

      const { getByTestId } = render(
        <TestComponent
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onChange={onChange}
        />
      );

      const elementEl = getByTestId('element');
      const handleEl = getByTestId('handle');

      jest
        .spyOn(elementEl, 'getBoundingClientRect')
        .mockReturnValue({ width: 100 } as DOMRect)
        .mockReturnValueOnce({ width: 100 } as DOMRect)
        .mockReturnValueOnce({ width: 50 } as DOMRect);

      fireEvent.mouseDown(handleEl);
      fireEvent.mouseMove(handleEl, { clientX: 100, clientY: 0 });

      // Drag start
      // ----------------

      // Drag started, onChange will be called in rAF
      expect(onDragStart).toHaveBeenCalledTimes(1);
      expect(onDragEnd).toHaveBeenCalledTimes(0);
      expect(onChange).toHaveBeenCalledTimes(0);

      jest.runAllTimers();
      expect(onChange).toHaveBeenCalledTimes(1);
      // Drag end
      // ----------------

      jest.clearAllMocks();

      jest
        .spyOn(elementEl, 'getBoundingClientRect')
        .mockReturnValueOnce({ width: 50 } as DOMRect)
        .mockReturnValueOnce({ width: 100 } as DOMRect);

      fireEvent.mouseMove(handleEl, { clientX: 200, clientY: 0 });
      fireEvent.mouseUp(document.body, { clientX: 200, clientY: 0 });

      // onChange will be called immediately and *before* onDragEnd as the drag ends
      expect(onDragStart).toHaveBeenCalledTimes(0);
      expect(onDragEnd).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.invocationCallOrder[0]).toBeLessThan(
        onDragEnd.mock.invocationCallOrder[0]
      );
    });
  });

  describe('touch', () => {
    const setup = () => {
      const onDragEnd = jest.fn();
      const onChange = jest.fn();
      const { getByTestId } = render(
        <TestComponent onDragEnd={onDragEnd} onChange={onChange} />
      );
      const elementEl = getByTestId('element');
      const wrapperEl = elementEl.parentElement as HTMLElement;

      // jsdom has no layout: the element is as wide as the variable says
      jest.spyOn(elementEl, 'getBoundingClientRect').mockImplementation(
        () =>
          ({
            width: parseFloat(
              wrapperEl.style.getPropertyValue('--width') || '200'
            ),
          } as DOMRect)
      );

      return {
        onDragEnd,
        onChange,
        handleEl: getByTestId('handle'),
        width: () => wrapperEl.style.getPropertyValue('--width'),
      };
    };

    const finger = (clientX: number, identifier = 1) => ({
      clientX,
      clientY: 0,
      identifier,
    });

    const start = (handleEl: HTMLElement) =>
      fireEvent.touchStart(handleEl, {
        touches: [finger(0)],
        changedTouches: [finger(0)],
      });

    it.each(['touchEnd', 'touchCancel'] as const)(
      'should end the drag at the position of the lifted finger on %s',
      (type) => {
        const { handleEl, onDragEnd, width } = setup();

        start(handleEl);
        fireEvent[type](handleEl, {
          touches: [],
          changedTouches: [finger(100)],
        });

        expect(width()).toBe('300px');
        expect(onDragEnd).toHaveBeenCalledTimes(1);
        expect(onDragEnd.mock.calls[0][1].value).toBe(300);
      }
    );

    // Another finger is on the screen first, so it is `touches[0]`. It does not move.
    it.each([
      ['a tap on the handle', 220],
      ['a drag of the handle', 270],
    ])(
      'should keep the size with another finger on the screen: %s',
      (_, clientX) => {
        const { handleEl, width } = setup();
        const other = finger(720, 2);

        fireEvent.touchStart(handleEl, {
          touches: [other, finger(220)],
          changedTouches: [finger(220)],
        });
        fireEvent.touchMove(document.body, {
          touches: [other, finger(clientX)],
          changedTouches: [finger(clientX)],
        });
        jest.runAllTimers();
        fireEvent.touchEnd(handleEl, {
          touches: [other],
          changedTouches: [finger(clientX)],
        });

        expect(width()).toBe('200px');
      }
    );

    it('should not end the drag a second time on a later touchcancel', () => {
      const { handleEl, onDragEnd } = setup();

      start(handleEl);
      fireEvent.touchEnd(handleEl, {
        touches: [],
        changedTouches: [finger(100)],
      });
      fireEvent.touchCancel(document.body, {
        touches: [],
        changedTouches: [finger(100)],
      });

      expect(onDragEnd).toHaveBeenCalledTimes(1);
    });

    it.each(['touchEnd', 'touchCancel'] as const)(
      'should ignore later touch moves after %s',
      (type) => {
        const { handleEl, onChange, width } = setup();

        start(handleEl);
        fireEvent[type](handleEl, {
          touches: [],
          changedTouches: [finger(100)],
        });
        onChange.mockClear();

        fireEvent.touchMove(document.body, { touches: [finger(400)] });
        jest.runAllTimers();

        expect(onChange).not.toHaveBeenCalled();
        expect(width()).toBe('300px');
      }
    );
  });
});
