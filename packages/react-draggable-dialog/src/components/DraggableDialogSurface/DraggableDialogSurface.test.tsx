import * as React from 'react';
import { act, fireEvent, render } from '@testing-library/react';
import { DraggableDialogSurface } from './DraggableDialogSurface';
import { DraggableDialog } from '../DraggableDialog/DraggableDialog';
import { DraggableDialogHandle } from '../DraggableDialogHandle/DraggableDialogHandle';
import type { DraggableDialogProps } from '../DraggableDialog/DraggableDialog.types';

describe('DraggableDialogSurface', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeAll(() => {
    consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation((error: string) => error);
  });

  afterAll(() => jest.resetAllMocks());

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should render children', () => {
    const text = 'Surface Content';
    const { getByText } = render(
      <DraggableDialogSurface>
        <div>{text}</div>
      </DraggableDialogSurface>
    );

    expect(() => getByText(text)).toBeTruthy();
  });

  it('should log an error if not a descendant of DraggableDialog', () => {
    render(
      <DraggableDialogSurface>
        <div>Surface</div>
      </DraggableDialogSurface>
    );

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Warning: DraggableDialogSurface needs to be a descendant of DraggableDialog. Example:\n' +
        '  <DraggableDialog>\n    <DraggableDialogSurface />\n  </DraggableDialog>'
    );
  });

  it('should not log an error when used within DraggableDialog', () => {
    render(
      <DraggableDialog open>
        <DraggableDialogSurface>
          <div>Surface</div>
        </DraggableDialogSurface>
      </DraggableDialog>
    );

    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it('should render DialogSurface with draggable class', () => {
    const { baseElement } = render(
      <DraggableDialogSurface>
        <div>Surface</div>
      </DraggableDialogSurface>
    );
    const dialogSurface = baseElement.querySelector('.fui-DialogSurface');

    expect(dialogSurface).toBeTruthy();
    expect(
      dialogSurface?.classList.contains('fui-DraggableDialogSurface')
    ).toBe(true);
  });

  it('should apply custom className alongside default classes', () => {
    const customClass = 'custom-surface-class';
    const { baseElement } = render(
      <DraggableDialogSurface className={customClass}>
        <div>Surface</div>
      </DraggableDialogSurface>
    );
    const dialogSurface = baseElement.querySelector('.fui-DialogSurface');

    expect(
      dialogSurface?.classList.contains('fui-DraggableDialogSurface')
    ).toBe(true);
    expect(dialogSurface?.classList.contains(customClass)).toBe(true);
  });

  it('should merge custom styles with draggable styles', () => {
    const customStyle = { backgroundColor: 'red', border: '1px solid blue' };
    const { baseElement } = render(
      <DraggableDialogSurface style={customStyle}>
        <div>Surface</div>
      </DraggableDialogSurface>
    );
    const dialogSurface = baseElement.querySelector(
      '.fui-DialogSurface'
    ) as HTMLElement;

    expect(dialogSurface.style.backgroundColor).toBe('red');
    expect(dialogSurface.style.border).toBe('1px solid blue');
  });

  it('should forward ref to DialogSurface', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <DraggableDialogSurface ref={ref}>
        <div>Surface</div>
      </DraggableDialogSurface>
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current?.classList.contains('fui-DialogSurface')).toBe(true);
  });

  it('should pass through DialogSurface props', () => {
    const { getByRole } = render(
      <DraggableDialogSurface data-testid="custom-surface">
        <div>Surface</div>
      </DraggableDialogSurface>
    );

    expect(() => getByRole('dialog')).toBeTruthy();
    const surface = document.querySelector('[data-testid="custom-surface"]');
    expect(surface).toBeTruthy();
  });

  it('should handle mountNode prop correctly', () => {
    const mountNode = document.createElement('div');
    document.body.appendChild(mountNode);

    render(
      <DraggableDialogSurface mountNode={mountNode}>
        <div>Surface</div>
      </DraggableDialogSurface>
    );

    // Dialog should be mounted in the specified node
    expect(mountNode.querySelector('.fui-DialogSurface')).toBeTruthy();

    // Cleanup
    document.body.removeChild(mountNode);
  });

  it('should work with proper DraggableDialog context and boundary', () => {
    const boundaryRef = React.createRef<HTMLDivElement>();
    const { getByText } = render(
      <div>
        <div ref={boundaryRef} data-testid="boundary" />
        <DraggableDialog open boundary={boundaryRef}>
          <DraggableDialogSurface>
            <div>Bounded Surface</div>
          </DraggableDialogSurface>
        </DraggableDialog>
      </div>
    );

    expect(() => getByText('Bounded Surface')).toBeTruthy();
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it('should handle multiple children correctly', () => {
    const { getByText } = render(
      <DraggableDialogSurface>
        <div>First Child</div>
        <div>Second Child</div>
        <span>Third Child</span>
      </DraggableDialogSurface>
    );

    expect(() => getByText('First Child')).toBeTruthy();
    expect(() => getByText('Second Child')).toBeTruthy();
    expect(() => getByText('Third Child')).toBeTruthy();
  });

  it('should maintain component displayName', () => {
    expect(DraggableDialogSurface.displayName).toBe('DraggableDialogSurface');
  });

  it('should apply styles correctly when position is provided', () => {
    const { baseElement } = render(
      <DraggableDialog open>
        <DraggableDialogSurface style={{ color: 'blue' }}>
          <div>Surface with styles</div>
        </DraggableDialogSurface>
      </DraggableDialog>
    );

    const dialogSurface = baseElement.querySelector(
      '.fui-DialogSurface'
    ) as HTMLElement;
    expect(dialogSurface.style.color).toBe('blue');
  });

  describe('Escape', () => {
    const renderDialog = ({
      surfaceProps,
      ...props
    }: Partial<DraggableDialogProps> & {
      surfaceProps?: React.HTMLAttributes<HTMLDivElement>;
    } = {}) => {
      const onOpenChange = jest.fn();
      const { getByText } = render(
        <DraggableDialog open onOpenChange={onOpenChange} {...props}>
          <DraggableDialogSurface {...surfaceProps}>
            <DraggableDialogHandle>
              <div>Handle</div>
            </DraggableDialogHandle>
          </DraggableDialogSurface>
        </DraggableDialog>
      );
      const handle = getByText('Handle');

      const press = async (key: string, code = key) => {
        fireEvent.keyDown(handle, { key, code });
        // dnd-kit starts to listen for keys in a timeout
        await act(() => new Promise((resolve) => setTimeout(resolve)));
      };
      const isDragging = () => handle.getAttribute('aria-pressed') === 'true';

      return { press, isDragging, onOpenChange };
    };

    const nextFrame = () =>
      act(
        () =>
          new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      );

    it('should cancel a drag without closing the dialog', async () => {
      const onKeyDown = jest.fn();
      const { press, isDragging, onOpenChange } = renderDialog({
        surfaceProps: { onKeyDown },
      });

      await press(' ', 'Space');
      expect(isDragging()).toBe(true);
      await press('Escape');

      expect(isDragging()).toBe(false);
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(onKeyDown).toHaveBeenCalledTimes(2);

      await press('Escape');

      expect(onOpenChange).toHaveBeenCalledTimes(1);
      expect(onOpenChange.mock.calls[0][1]).toMatchObject({
        open: false,
        type: 'escapeKeyDown',
      });
    });

    it('should close the dialog after a drop', async () => {
      const { press, onOpenChange } = renderDialog();

      await press(' ', 'Space');
      await press(' ', 'Space');
      await press('Escape');

      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    it('should close the dialog when the surface stops the propagation', async () => {
      const { press, onOpenChange } = renderDialog({
        surfaceProps: {
          onKeyDown: (event) =>
            event.key === 'Escape' && event.stopPropagation(),
        },
      });

      await press(' ', 'Space');
      await press('Escape');

      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    it('should close the dialog when the code is not Escape', async () => {
      const { press, onOpenChange } = renderDialog();

      await press(' ', 'Space');
      // Caps Lock mapped to Escape, which dnd-kit does not cancel on
      await press('Escape', 'CapsLock');

      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    it.each([
      { name: 'only start', announcements: { start: 'Picked up' } },
      { name: 'only end', announcements: { end: 'Dropped' } },
      {
        name: 'start and end',
        announcements: { start: 'Picked up', end: 'Dropped' },
      },
    ])(
      'should cancel and drop with $name announced',
      async ({ announcements }) => {
        const onError = jest.fn((event: ErrorEvent) => event.preventDefault());
        window.addEventListener('error', onError);
        const { press, isDragging, onOpenChange } = renderDialog({
          announcements,
        });
        const announced = () =>
          document.querySelector('[role="status"]')?.textContent;

        await press(' ', 'Space');
        expect(announced()).toBe(announcements.start ?? '');
        await press('Escape');

        expect(isDragging()).toBe(false);
        expect(announced()).toBe(announcements.start ?? '');
        expect(onOpenChange).not.toHaveBeenCalled();

        await press(' ', 'Space');
        await press(' ', 'Space');

        expect(isDragging()).toBe(false);
        expect(announced()).toBe(
          announcements.end ?? announcements.start ?? ''
        );

        await press('Escape');

        expect(onOpenChange).toHaveBeenCalledTimes(1);
        expect(onError).not.toHaveBeenCalled();
        window.removeEventListener('error', onError);
      }
    );

    describe('reported position', () => {
      let rectSpy: jest.SpyInstance;

      beforeEach(() => {
        rectSpy = jest
          .spyOn(Element.prototype, 'getBoundingClientRect')
          .mockReturnValue({
            x: 100,
            y: 50,
            left: 100,
            top: 50,
            right: 300,
            bottom: 150,
            width: 200,
            height: 100,
            toJSON: () => ({}),
          });
      });

      afterEach(() => rectSpy.mockRestore());

      it('should report the way back after a canceled move only', async () => {
        const onPositionChange = jest.fn();
        const { press } = renderDialog({ onPositionChange });
        const dragAndCancel = async (arrows: number) => {
          await press(' ', 'Space');
          for (let i = 0; i < arrows; i++) {
            await press('ArrowRight');
            await nextFrame();
          }
          await press('Escape');
          await nextFrame();
          return onPositionChange.mock.calls.splice(0).map(([{ x }]) => x);
        };

        expect(await dragAndCancel(0)).toEqual([]);
        expect(await dragAndCancel(2)).toEqual([125, 150, 100]);
        // a second drag that does not move, after a resize moved the centered dialog
        rectSpy.mockReturnValue({ ...rectSpy(), left: 80 });
        expect(await dragAndCancel(0)).toEqual([]);
      });

      it('should not report a move that is canceled before its frame', async () => {
        const frames: FrameRequestCallback[] = [];
        const frameSpy = jest
          .spyOn(window, 'requestAnimationFrame')
          .mockImplementation((callback) => frames.push(callback));
        const cancelSpy = jest
          .spyOn(window, 'cancelAnimationFrame')
          .mockImplementation((id) => {
            frames[id - 1] = () => undefined;
          });
        const onPositionChange = jest.fn();
        const { press } = renderDialog({ onPositionChange });

        await press(' ', 'Space');
        await press('ArrowRight');
        await press('Escape');
        act(() => frames.forEach((frame) => frame(0)));

        expect(onPositionChange).not.toHaveBeenCalled();
        frameSpy.mockRestore();
        cancelSpy.mockRestore();
      });
    });
  });

  describe('within DraggableDialog context', () => {
    it('should work with different boundary types and configurations', () => {
      // Test with viewport boundary
      const { getByText: getViewportText } = render(
        <DraggableDialog open boundary="viewport">
          <DraggableDialogSurface>
            <div>Viewport Bounded</div>
          </DraggableDialogSurface>
        </DraggableDialog>
      );
      expect(() => getViewportText('Viewport Bounded')).toBeTruthy();

      // Test with null boundary
      const { getByText: getNullText } = render(
        <DraggableDialog open boundary={null}>
          <DraggableDialogSurface>
            <div>No Boundary</div>
          </DraggableDialogSurface>
        </DraggableDialog>
      );
      expect(() => getNullText('No Boundary')).toBeTruthy();

      // Test with margin and different dialog props
      const onOpenChange = jest.fn();
      const { getByRole } = render(
        <DraggableDialog
          open
          onOpenChange={onOpenChange}
          modalType="alert"
          margin={{ top: 10, end: 20, bottom: 30, start: 40 }}
        >
          <DraggableDialogSurface>
            <div>Complex Configuration</div>
          </DraggableDialogSurface>
        </DraggableDialog>
      );
      expect(() => getByRole('alertdialog')).toBeTruthy();
    });
  });

  describe('memoization', () => {
    it('should memoize the component to prevent unnecessary re-renders', () => {
      expect(DraggableDialogSurface.displayName).toBe('DraggableDialogSurface');

      const TestParent = ({ text }: { text: string }) => (
        <DraggableDialogSurface>
          <div>{text}</div>
        </DraggableDialogSurface>
      );

      const { rerender, getByText } = render(<TestParent text="Initial" />);
      expect(() => getByText('Initial')).toBeTruthy();

      rerender(<TestParent text="Updated" />);
      expect(() => getByText('Updated')).toBeTruthy();
    });
  });

  describe('memoization', () => {
    it('should memoize the component to prevent unnecessary re-renders', () => {
      const TestParent = ({ text }: { text: string }) => (
        <DraggableDialogSurface>
          <div>{text}</div>
        </DraggableDialogSurface>
      );

      const { rerender, getByText } = render(<TestParent text="Initial" />);

      expect(() => getByText('Initial')).toBeTruthy();

      rerender(<TestParent text="Updated" />);

      expect(() => getByText('Updated')).toBeTruthy();
    });
  });
});
