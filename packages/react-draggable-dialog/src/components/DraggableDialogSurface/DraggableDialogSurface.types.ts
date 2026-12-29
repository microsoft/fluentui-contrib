import { DialogSurfaceProps } from '@fluentui/react-components';

export type DraggableDialogSurfaceProps = DialogSurfaceProps;

export type DraggableDialogSurfaceState = {
  /**
   * Ref to the draggable dialog surface.
   */
  ref: React.RefObject<HTMLDivElement>;

  /**
   * Style to apply to the draggable dialog surface.
   */
  style: React.CSSProperties | undefined;

  /**
   * Key handler of the draggable dialog surface, calls the one from the props.
   */
  onKeyDown: React.KeyboardEventHandler<HTMLDivElement>;

  /**
   * Where the draggable surface should be mounted on DOM
   */
  mountNode?: DraggableDialogSurfaceProps['mountNode'];
};
