import * as React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { createTableColumn } from '@fluentui/react-components';
import type { TableColumnDefinition } from '@fluentui/react-components';
import {
  DataGrid,
  DataGridBody,
  DataGridCell,
  DataGridHeader,
  DataGridHeaderCell,
  DataGridRow,
} from '../../index';
import type { RowRenderer } from '../../index';

type Item = { name: string };

const items: Item[] = [{ name: 'One' }, { name: 'Two' }];

const columns: TableColumnDefinition<Item>[] = [
  createTableColumn<Item>({
    columnId: 'name',
    renderHeaderCell: () => 'Name',
    renderCell: (item) => item.name,
  }),
];

// The positions that the tests scroll to
const firstLeft = 100;
const secondLeft = 220;
// The end of the body's range in the test where the body cannot scroll as far as the header
const bodyMaxLeft = 92;

const renderRow: RowRenderer<Item> = ({ item, rowId }, style) => (
  <DataGridRow<Item> key={rowId} style={style}>
    {({ renderCell }) => <DataGridCell>{renderCell(item)}</DataGridCell>}
  </DataGridRow>
);

const renderDataGrid = () => {
  const { getAllByRole } = render(
    <DataGrid items={items} columns={columns}>
      <DataGridHeader>
        <DataGridRow>
          {({ renderHeaderCell }) => (
            <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>
          )}
        </DataGridRow>
      </DataGridHeader>
      <DataGridBody<Item> itemSize={40} height={100}>
        {renderRow}
      </DataGridBody>
    </DataGrid>
  );
  const [header, bodyRoot] = getAllByRole('rowgroup');

  // The element of the body that scrolls is the outer element of the react-window list
  return { header, body: bodyRoot.firstElementChild as HTMLElement };
};

describe('DataGrid', () => {
  const originalScroll = HTMLElement.prototype.scroll;

  beforeAll(() => {
    // jsdom doesn't implement scroll() on elements
    HTMLElement.prototype.scroll = function (
      this: HTMLElement,
      options?: ScrollToOptions
    ) {
      this.scrollLeft = options?.left ?? this.scrollLeft;
    } as typeof HTMLElement.prototype.scroll;
  });

  afterAll(() => {
    HTMLElement.prototype.scroll = originalScroll;
  });

  describe('horizontal scroll', () => {
    it('should scroll the header with the body', () => {
      const { header, body } = renderDataGrid();

      body.scrollLeft = firstLeft;
      fireEvent.scroll(body);

      expect(header.scrollLeft).toBe(firstLeft);
    });

    it('should scroll the body with the header', () => {
      const { header, body } = renderDataGrid();

      header.scrollLeft = firstLeft;
      fireEvent.scroll(header);

      expect(body.scrollLeft).toBe(firstLeft);
    });

    it('should not scroll the header when the body is scrolled vertically', () => {
      const { header, body } = renderDataGrid();
      const headerScroll = jest.spyOn(header, 'scroll');

      body.scrollTop = 40;
      fireEvent.scroll(body);

      expect(headerScroll).not.toHaveBeenCalled();
    });

    it('should keep a scroll of the body that comes before the scroll event of the header', () => {
      const { header, body } = renderDataGrid();

      body.scrollLeft = firstLeft;
      fireEvent.scroll(body);
      // The header is at the first position now. A browser fires its scroll event later, and the body is scrolled
      // again before that.
      body.scrollLeft = secondLeft;
      fireEvent.scroll(header);
      fireEvent.scroll(body);

      expect(body.scrollLeft).toBe(secondLeft);
      expect(header.scrollLeft).toBe(secondLeft);
    });

    it('should keep a scroll of the header that comes before the scroll event of the body', () => {
      const { header, body } = renderDataGrid();

      header.scrollLeft = firstLeft;
      fireEvent.scroll(header);
      // The body is at the first position now. A browser fires its scroll event later, and the header is scrolled
      // again before that.
      header.scrollLeft = secondLeft;
      fireEvent.scroll(body);
      fireEvent.scroll(header);

      expect(header.scrollLeft).toBe(secondLeft);
      expect(body.scrollLeft).toBe(secondLeft);
    });

    it('should pull the header back when the body cannot scroll as far', () => {
      const { header, body } = renderDataGrid();
      body.scroll = ((options?: ScrollToOptions) => {
        body.scrollLeft = Math.min(
          options?.left ?? body.scrollLeft,
          bodyMaxLeft
        );
      }) as typeof body.scroll;

      header.scrollLeft = firstLeft;
      fireEvent.scroll(header);
      fireEvent.scroll(body);

      expect(body.scrollLeft).toBe(bodyMaxLeft);
      expect(header.scrollLeft).toBe(bodyMaxLeft);
    });
  });
});
