import {
  makeStyles,
  mergeClasses,
  useDataGridContext_unstable,
  useDataGridRowStyles_unstable as useDataGridRowStylesBase_unstable,
  DataGridRowState,
} from '@fluentui/react-components';

const useStyles = makeStyles({
  // Cells of resizable columns have a set width, so all rows get the same width. In a grid without resizable columns the
  // content of the cells would decide it, and the columns of a row with a long text would not line up with the others.
  resizable: {
    minWidth: 'fit-content',
  },
});

/**
 * Apply styling to the DataGridRow slots based on the state
 */
export const useDataGridRowStyles_unstable = (
  state: DataGridRowState
): DataGridRowState => {
  const classes = useStyles();
  const resizableColumns = useDataGridContext_unstable(
    (ctx) => ctx.resizableColumns
  );
  state.root.className = mergeClasses(
    resizableColumns && classes.resizable,
    state.root.className
  );

  useDataGridRowStylesBase_unstable(state);
  return state;
};
