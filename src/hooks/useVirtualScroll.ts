import { useState, useCallback, useRef, useEffect, type RefObject } from 'react';
import { ROW_HEIGHT, OVERSCAN } from '../utils/constants';
import type { VirtualScrollState } from '../types';

export function useVirtualScroll(
  containerRef: RefObject<HTMLDivElement>,
  totalRows: number
): VirtualScrollState & {
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
} {
  const [containerHeight, setContainerHeight] = useState(600);
  const [scrollTop, setScrollTop] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setContainerHeight(entry.contentRect.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef]);

  const onScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      setScrollTop(e.currentTarget.scrollTop);
      rafRef.current = null;
    });
  }, []);

  const totalHeight = totalRows * ROW_HEIGHT;
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const endIndex = Math.min(
    totalRows - 1,
    Math.ceil((scrollTop + containerHeight) / ROW_HEIGHT) + OVERSCAN
  );
  const offsetY = startIndex * ROW_HEIGHT;

  return { startIndex, endIndex, scrollTop, totalHeight, offsetY, onScroll };
}
