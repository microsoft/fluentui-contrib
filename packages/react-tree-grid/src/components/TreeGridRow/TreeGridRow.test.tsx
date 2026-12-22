import * as React from 'react';
import { fireEvent, render } from '@testing-library/react';
import {
  FluentProvider,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
} from '@fluentui/react-components';
import { TreeGridCell } from '../TreeGridCell';
import { TreeGridRow } from './TreeGridRow';

describe('TreeGridRow', () => {
  it('normalizes explicit level values below 1', () => {
    const result = render(
      <TreeGridRow
        data-testid="parent-row"
        defaultOpen
        level={0}
        subtree={
          <TreeGridRow data-testid="child-row">
            <TreeGridCell header>Child row</TreeGridCell>
          </TreeGridRow>
        }
      >
        <TreeGridCell header>Parent row</TreeGridCell>
      </TreeGridRow>
    );

    expect(result.getByTestId('parent-row').getAttribute('aria-level')).toBe(
      '1'
    );
    expect(result.getByTestId('child-row').getAttribute('aria-level')).toBe(
      '2'
    );
  });

  it('does not open on a click on the surface of a menu in one of its cells', () => {
    const onOpenChange = jest.fn();
    const result = render(
      <FluentProvider>
        <TreeGridRow
          onOpenChange={onOpenChange}
          subtree={
            <TreeGridRow>
              <TreeGridCell header>Child row</TreeGridCell>
            </TreeGridRow>
          }
        >
          <TreeGridCell header>Parent row</TreeGridCell>
          <TreeGridCell>
            <Menu open>
              <MenuTrigger disableButtonEnhancement>
                <button>More</button>
              </MenuTrigger>
              <MenuPopover data-testid="surface">
                <MenuList>
                  <MenuItem>Rename</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
          </TreeGridCell>
        </TreeGridRow>
      </FluentProvider>
    );

    fireEvent.click(result.getByTestId('surface'));
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.click(result.getByText('Parent row'));
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });
});
