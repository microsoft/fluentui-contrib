import * as React from 'react';
import { render } from '@testing-library/react';
import {
  createTableColumn,
  DataGridCell,
  DataGridHeaderCell,
  FluentProvider,
} from '@fluentui/react-components';
import type { DataGridProps } from '@fluentui/react-components';
import {
  DataGrid,
  DataGridBody,
  DataGridHeader,
  DataGridRow,
} from '../../index';

const items = [{ name: 'notes.txt' }, { name: 'report.xlsx' }];
const columns = [
  createTableColumn<{ name: string }>({
    columnId: 'name',
    renderHeaderCell: () => 'Name',
    renderCell: (item) => item.name,
  }),
];

const renderGrid = (props?: Partial<DataGridProps>) =>
  render(
    <FluentProvider>
      <DataGrid items={items} columns={columns} {...props}>
        <DataGridHeader>
          <DataGridRow>
            {({ renderHeaderCell }) => (
              <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>
            )}
          </DataGridRow>
        </DataGridHeader>
        <DataGridBody<{ name: string }> itemSize={44} height={200}>
          {({ item, rowId }, style) => (
            <DataGridRow<{ name: string }> key={rowId} style={style}>
              {({ renderCell }) => (
                <DataGridCell>{renderCell(item)}</DataGridCell>
              )}
            </DataGridRow>
          )}
        </DataGridBody>
      </DataGrid>
    </FluentProvider>
  );

const getMinWidths = (rows: HTMLElement[]) =>
  rows.map((row) => getComputedStyle(row).minWidth);

describe('DataGridRow', () => {
  it('does not let the content of its cells decide its width', () => {
    const result = renderGrid();

    const rows = result.getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(getMinWidths(rows)).not.toContain('fit-content');
  });

  it('is at least as wide as its cells when the columns are resizable', () => {
    const result = renderGrid({ resizableColumns: true });

    const rows = result.getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(getMinWidths(rows)).toEqual([
      'fit-content',
      'fit-content',
      'fit-content',
    ]);
  });
});
