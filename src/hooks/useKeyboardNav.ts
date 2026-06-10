import { useCallback, type RefObject } from 'react';
import type { FlatRow, TreeState, TreeAction } from '../types';
import type { Dispatch } from 'react';

export function useKeyboardNav(
  flatRows: FlatRow[],
  state: TreeState,
  dispatch: Dispatch<TreeAction>,
  scrollToNode: (id: string) => void
) {
  return useCallback(
    (e: React.KeyboardEvent) => {
      const { focusedId } = state;
      if (!focusedId) return;

      const currentIndex = flatRows.findIndex((r) => r.id === focusedId);
      if (currentIndex === -1) return;

      switch (e.key) {
        case 'ArrowDown': {
          e.preventDefault();
          if (currentIndex < flatRows.length - 1) {
            const next = flatRows[currentIndex + 1];
            dispatch({ type: 'FOCUS', id: next.id });
            dispatch({ type: 'SELECT', id: next.id });
            scrollToNode(next.id);
          }
          break;
        }

        case 'ArrowUp': {
          e.preventDefault();
          if (currentIndex > 0) {
            const prev = flatRows[currentIndex - 1];
            dispatch({ type: 'FOCUS', id: prev.id });
            dispatch({ type: 'SELECT', id: prev.id });
            scrollToNode(prev.id);
          }
          break;
        }

        case 'ArrowRight': {
          e.preventDefault();
          const node = state.nodes[focusedId];
          if (node && node.type === 'directory') {
            if (!state.expandedIds.has(focusedId)) {
              dispatch({ type: 'EXPAND', id: focusedId });
            } else if (node.children && node.children.length > 0) {
              const firstChild = node.children[0];
              dispatch({ type: 'FOCUS', id: firstChild });
              dispatch({ type: 'SELECT', id: firstChild });
              scrollToNode(firstChild);
            }
          }
          break;
        }

        case 'ArrowLeft': {
          e.preventDefault();
          if (state.expandedIds.has(focusedId)) {
            dispatch({ type: 'COLLAPSE', id: focusedId });
          } else {
            const node = state.nodes[focusedId];
            if (node && node.parentId) {
              dispatch({ type: 'FOCUS', id: node.parentId });
              dispatch({ type: 'SELECT', id: node.parentId });
              scrollToNode(node.parentId);
            }
          }
          break;
        }

        case 'Home': {
          e.preventDefault();
          if (flatRows.length > 0) {
            const first = flatRows[0];
            dispatch({ type: 'FOCUS', id: first.id });
            dispatch({ type: 'SELECT', id: first.id });
            scrollToNode(first.id);
          }
          break;
        }

        case 'End': {
          e.preventDefault();
          if (flatRows.length > 0) {
            const last = flatRows[flatRows.length - 1];
            dispatch({ type: 'FOCUS', id: last.id });
            dispatch({ type: 'SELECT', id: last.id });
            scrollToNode(last.id);
          }
          break;
        }

        case 'Enter': {
          e.preventDefault();
          const node = state.nodes[focusedId];
          if (node && node.type === 'directory') {
            dispatch({ type: 'TOGGLE_EXPAND', id: focusedId });
          }
          break;
        }

        case ' ': {
          e.preventDefault();
          dispatch({
            type: 'SELECT',
            id: focusedId,
            multi: e.ctrlKey || e.metaKey,
          });
          break;
        }

        case 'F2': {
          e.preventDefault();
          dispatch({ type: 'START_EDITING', id: focusedId, mode: 'rename' });
          break;
        }

        case 'Delete':
        case 'Backspace': {
          e.preventDefault();
          dispatch({ type: 'DELETE_NODE', id: focusedId });
          break;
        }

        case 'a': {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            dispatch({ type: 'SELECT_ALL', ids: flatRows.map((r) => r.id) });
          }
          break;
        }
      }
    },
    [flatRows, state, dispatch, scrollToNode]
  );
}
