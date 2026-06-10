import { createContext, useContext, useReducer, useEffect, useRef, type ReactNode, type Dispatch } from 'react';
import type { TreeState, TreeAction, AsyncChildrenLoader } from '../types';
import { treeReducer } from './treeReducer';
import { STORAGE_KEY } from '../utils/constants';

interface TreeContextValue {
  state: TreeState;
  dispatch: Dispatch<TreeAction>;
  asyncLoader?: AsyncChildrenLoader;
}

const initialState: TreeState = {
  nodes: {},
  rootIds: [],
  expandedIds: new Set(),
  selectedIds: new Set(),
  focusedId: null,
  contextMenu: { visible: false, x: 0, y: 0, targetId: null },
  editingId: null,
  editingMode: null,
  dragSourceId: null,
  dropTargetId: null,
  dropPosition: null,
  flatVersion: 0,
};

const TreeContext = createContext<TreeContextValue | null>(null);

export function useTreeContext(): TreeContextValue {
  const ctx = useContext(TreeContext);
  if (!ctx) throw new Error('useTreeContext must be used within TreeProvider');
  return ctx;
}

export function TreeProvider({
  children,
  asyncLoader,
}: {
  children: ReactNode;
  asyncLoader?: AsyncChildrenLoader;
}) {
  const [state, dispatch] = useReducer(treeReducer, initialState);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load persisted expanded state on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.expandedIds)) {
          dispatch({ type: 'SET_EXPANDED', ids: parsed.expandedIds });
        }
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  // Persist expanded state (debounced)
  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ expandedIds: Array.from(state.expandedIds) })
        );
      } catch {
        // Ignore quota errors
      }
    }, 500);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [state.expandedIds]);

  return (
    <TreeContext.Provider value={{ state, dispatch, asyncLoader }}>
      {children}
    </TreeContext.Provider>
  );
}
