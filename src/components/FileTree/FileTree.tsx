import React, { useRef, useCallback } from 'react';
import { useTreeContext } from '../../store/TreeContext';
import { useFlattenTree } from '../../hooks/useFlattenTree';
import { useVirtualScroll } from '../../hooks/useVirtualScroll';
import { useScrollToNode } from '../../hooks/useScrollToNode';
import { useKeyboardNav } from '../../hooks/useKeyboardNav';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { useContextMenu } from '../../hooks/useContextMenu';
import { VirtualList } from '../VirtualList/VirtualList';
import { TreeNodeRow } from '../TreeNodeRow/TreeNodeRow';
import { ContextMenu } from '../ContextMenu/ContextMenu';
import { ROW_HEIGHT } from '../../utils/constants';
import type { FlatRow, AsyncChildrenLoader } from '../../types';

interface FileTreeProps {
  asyncLoader?: AsyncChildrenLoader;
  treeId?: string;
}

export const FileTree: React.FC<FileTreeProps> = ({ asyncLoader, treeId = 'tree-1' }) => {
  const { state, dispatch } = useTreeContext();
  const containerRef = useRef<HTMLDivElement>(null);
  const flatRows = useFlattenTree();

  const scrollState = useVirtualScroll(containerRef, flatRows.length);
  const scrollToNode = useScrollToNode(containerRef, flatRows);
  const handleKeyDown = useKeyboardNav(flatRows, state, dispatch, scrollToNode);
  const { onDragStart, onDragOver, onDragLeave, onDrop, onDragEnd } =
    useDragAndDrop(state, dispatch);
  const { onContextMenu, closeContextMenu } = useContextMenu(state, dispatch);

  const handleToggle = useCallback(
    (id: string) => {
      const node = state.nodes[id];
      if (!node || node.type !== 'directory') return;

      // Async loading
      if (!node.isLoaded && asyncLoader && !state.expandedIds.has(id)) {
        dispatch({ type: 'SET_LOADING', id, loading: true });
        dispatch({ type: 'EXPAND', id });
        asyncLoader(id)
          .then((children) => {
            dispatch({ type: 'SET_CHILDREN', parentId: id, children });
          })
          .catch(() => {
            dispatch({ type: 'SET_LOADING', id, loading: false });
          });
        return;
      }

      dispatch({ type: 'TOGGLE_EXPAND', id });
    },
    [state.nodes, state.expandedIds, dispatch, asyncLoader]
  );

  const handleSelect = useCallback(
    (id: string, multi: boolean) => {
      dispatch({ type: 'SELECT', id, multi });
      dispatch({ type: 'FOCUS', id });
    },
    [dispatch]
  );

  const handleRenameCommit = useCallback(
    (id: string, newName: string) => {
      dispatch({ type: 'RENAME_NODE', id, newName });
      dispatch({ type: 'STOP_EDITING' });
    },
    [dispatch]
  );

  const handleRenameCancel = useCallback(() => {
    // If it was a new node being created, delete it
    if (state.editingMode !== 'rename' && state.editingId) {
      dispatch({ type: 'DELETE_NODE', id: state.editingId });
    }
    dispatch({ type: 'STOP_EDITING' });
  }, [dispatch, state.editingId, state.editingMode]);

  // Visible rows
  const visibleRows = flatRows.slice(
    scrollState.startIndex,
    scrollState.endIndex + 1
  );

  return (
    <div
      role="tree"
      aria-label="File Explorer"
      tabIndex={0}
      data-tree-id={treeId}
      onKeyDown={handleKeyDown}
      onContextMenu={(e) => onContextMenu(e)}
      style={{
        height: '100%',
        outline: 'none',
        fontFamily: "'Segoe UI', -apple-system, sans-serif",
        fontSize: 13,
        color: '#cccccc',
        background: '#252526',
        position: 'relative',
      }}
    >
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <VirtualList
        scrollState={scrollState}
        onScroll={scrollState.onScroll}
        containerRef={containerRef}
      >
        {visibleRows.map((row) => {
          const isSelected = state.selectedIds.has(row.id);
          const isFocused = state.focusedId === row.id;
          const isEditing = state.editingId === row.id;
          const isDropTarget = state.dropTargetId === row.id;

          return (
            <TreeNodeRow
              key={row.id}
              row={row}
              isSelected={isSelected}
              isFocused={isFocused}
              isEditing={isEditing}
              editingMode={
                isEditing ? state.editingMode : null
              }
              isDragOver={isDropTarget}
              dropPosition={
                isDropTarget ? state.dropPosition : null
              }
              onToggle={handleToggle}
              onSelect={handleSelect}
              onContextMenu={(e) => onContextMenu(e, row)}
              onDragStart={(e) => onDragStart(e, row)}
              onDragOver={(e) => onDragOver(e, row)}
              onDragLeave={onDragLeave}
              onDrop={(e) => onDrop(e, row)}
              onDragEnd={onDragEnd}
              onRenameCommit={handleRenameCommit}
              onRenameCancel={handleRenameCancel}
            />
          );
        })}
      </VirtualList>

      <ContextMenu
        state={state}
        dispatch={dispatch}
        onClose={closeContextMenu}
      />
    </div>
  );
};
