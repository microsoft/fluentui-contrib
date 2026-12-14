// The scrollLeft that syncScrollLeft gave an element, kept until the scroll event of that scroll is handled
const syncedScrollLeft = new WeakMap<HTMLElement, number>();

/**
 * Scrolls `target` to the scrollLeft of `source`. Call it from the scroll event of `source`.
 *
 * The scroll that it makes on `target` fires a scroll event on `target` later. By then `source` can have been
 * scrolled again, and handling that event would scroll `source` back. So that event is skipped, but only while
 * `target` is still at the position it was given: a `target` that couldn't scroll that far still pulls `source`
 * back to where it stopped.
 */
export const syncScrollLeft = (
  source: HTMLElement,
  target: HTMLElement
): void => {
  const left = source.scrollLeft;
  const synced = syncedScrollLeft.get(source);
  syncedScrollLeft.delete(source);

  if (synced === left) {
    return;
  }

  const previousLeft = target.scrollLeft;
  target.scroll({ left, behavior: 'instant' });

  // No scroll event follows when the scroll didn't move the target
  if (target.scrollLeft !== previousLeft) {
    syncedScrollLeft.set(target, left);
  }
};
