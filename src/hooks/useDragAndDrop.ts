import { useCallback, type Dispatch } from 'react';
import type { FlatRow, TreeState, TreeAction } from '../types';
import { ROW_HEIGHT } from '../utils/constants';
import { isValidDrop } from '../utils/pathUtils';

export function useDragAndDrop(
  state: TreeState,
  dispatch: Dispatch<TreeAction>
) {
  const onDragStart = useCallback(
    (e: React.DragEvent, row: FlatRow) => {
      e.dataTransfer.setData(
        'application/x-tree-node',
        JSON.stringify({ id: row.id, type: row.type })
      );
      e.dataTransfer.effectAllowed = 'move';
      dispatch({ type: 'SET_DRAG_SOURCE', id: row.id });
    },
    [dispatch]
  );

  const onDragOver = useCallback(
    (e: React.DragEvent, row: FlatRow) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';

      const rect = e.currentTarget.getBoundingClientRect();
      const y = e.clientY - rect.top;
      let position: 'before' | 'after' | 'inside';

      if (row.type === 'directory') {
        if (y < 4) position = 'before';
        else if (y > ROW_HEIGHT - 4) position = 'after';
        else position = 'inside';
      } else {
        if (y < ROW_HEIGHT / 2) position = 'before';
        else position = 'after';
      }

      dispatch({ type: 'SET_DROP_TARGET', id: row.id, position });
    },
    [dispatch]
  );

  const onDragLeave = useCallback(
    (_e: React.DragEvent) => {
      dispatch({ type: 'SET_DROP_TARGET', id: null, position: null });
    },
    [dispatch]
  );

  const onDrop = useCallback(
    (e: React.DragEvent, _row: FlatRow) => {
      e.preventDefault();

      const raw = e.dataTransfer.getData('application/x-tree-node');
      if (!raw) return;

      let data: { id: string; type: string };
      try {
        data = JSON.parse(raw);
      } catch {
        return;
      }

      const sourceId = data.id;
      const targetId = state.dropTargetId;
      const position = state.dropPosition;

      if (!targetId || !position) return;
      if (!isValidDrop(sourceId, targetId, position, state.nodes)) return;

      dispatch({
        type: 'MOVE_NODE',
        sourceId,
        targetId,
        position,
      });
      dispatch({ type: 'SET_DRAG_SOURCE', id: null });
      dispatch({ type: 'SET_DROP_TARGET', id: null, position: null });
    },
    [state.dropTargetId, state.dropPosition, state.nodes, dispatch]
  );

  const onDragEnd = useCallback(
    (_e: React.DragEvent) => {
      dispatch({ type: 'SET_DRAG_SOURCE', id: null });
      dispatch({ type: 'SET_DROP_TARGET', id: null, position: null });
    },
    [dispatch]
  );

  return { onDragStart, onDragOver, onDragLeave, onDrop, onDragEnd };
}
