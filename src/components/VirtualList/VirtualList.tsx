import React, { type CSSProperties, type ReactNode } from 'react';
import type { VirtualScrollState } from '../../types';

interface VirtualListProps {
  scrollState: VirtualScrollState;
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  containerRef: React.RefObject<HTMLDivElement>;
  children: ReactNode;
  style?: CSSProperties;
}

export const VirtualList: React.FC<VirtualListProps> = ({
  scrollState,
  onScroll,
  containerRef,
  children,
  style,
}) => {
  const { totalHeight, offsetY } = scrollState;

  return (
    <div
      ref={containerRef}
      onScroll={onScroll}
      style={{
        overflow: 'auto',
        height: '100%',
        position: 'relative',
        willChange: 'transform',
        ...style,
      }}
    >
      {/* Spacer to create scrollbar */}
      <div style={{ height: totalHeight, position: 'relative' }}>
        {/* Positioned row container */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            transform: `translateY(${offsetY}px)`,
            willChange: 'transform',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
