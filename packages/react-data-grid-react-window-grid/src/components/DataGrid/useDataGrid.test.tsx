import { renderHook } from '@testing-library/react';

import { useDataGrid_unstable } from './useDataGrid';

// the same arrays on every render, as the base hook updates state when they change
const items = ['a', 'b'];
const columns: never[] = [];

describe('useDataGrid', () => {
  const rowCount = (props: Record<string, unknown>) =>
    renderHook(() => useDataGrid_unstable({ items, columns, ...props }, null))
      .result.current.root['aria-rowcount'];

  it('should count the header row', () => {
    expect(rowCount({})).toBe(3);
  });

  it('should keep an aria-rowcount prop', () => {
    expect(rowCount({ 'aria-rowcount': 10 })).toBe(10);
  });

  it('should count the rows when the aria-rowcount prop is undefined', () => {
    expect(rowCount({ 'aria-rowcount': undefined })).toBe(3);
  });
});
