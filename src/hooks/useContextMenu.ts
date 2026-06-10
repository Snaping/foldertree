import { useCallback, useEffect, type Dispatch } from 'react';
import type { FlatRow, TreeState, TreeAction } from '../types';

export function useContextMenu(
  state: TreeState,
  dispatch: Dispatch<TreeAction>
) {
  const onContextMenu = useCallback(
    (e: React.MouseEvent, row?: FlatRow) => {
      e.preventDefault();
      e.stopPropagation();

      let x = e.clientX;
      let y = e.clientY;

      const MENU_WIDTH = 200;
      const MENU_HEIGHT = 220;

      if (x + MENU_WIDTH > window.innerWidth) {
        x = window.innerWidth - MENU_WIDTH - 8;
      }
      if (y + MENU_HEIGHT > window.innerHeight) {
        y = window.innerHeight - MENU_HEIGHT - 8;
      }

      dispatch({
        type: 'SHOW_CONTEXT_MENU',
        x,
        y,
        targetId: row ? row.id : null,
      });
    },
    [dispatch]
  );

  const closeContextMenu = useCallback(() => {
    dispatch({ type: 'HIDE_CONTEXT_MENU' });
  }, [dispatch]);

  useEffect(() => {
    if (!state.contextMenu.visible) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeContextMenu();
    };
    const onScroll = () => closeContextMenu();

    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [state.contextMenu.visible, closeContextMenu]);

  return { onContextMenu, closeContextMenu };
}
