import { useCallback, type RefObject } from 'react';
import { ROW_HEIGHT } from '../utils/constants';
import type { FlatRow } from '../types';

export function useScrollToNode(
  containerRef: RefObject<HTMLDivElement>,
  flatRows: FlatRow[]
) {
  return useCallback(
    (nodeId: string) => {
      const container = containerRef.current;
      if (!container) return;

      const row = flatRows.find((r) => r.id === nodeId);
      if (!row) return;

      const targetTop = row.index * ROW_HEIGHT;
      const containerHeight = container.clientHeight;
      const currentScrollTop = container.scrollTop;

      if (targetTop < currentScrollTop) {
        container.scrollTop = targetTop;
      } else if (targetTop + ROW_HEIGHT > currentScrollTop + containerHeight) {
        container.scrollTop = targetTop + ROW_HEIGHT - containerHeight;
      }
    },
    [containerRef, flatRows]
  );
}
