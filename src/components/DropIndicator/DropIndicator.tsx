import React from 'react';

interface DropIndicatorProps {
  position: 'before' | 'after' | 'inside';
}

export const DropIndicator: React.FC<DropIndicatorProps> = ({ position }) => {
  if (position === 'inside') {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          border: '1px dashed #007fd4',
          borderRadius: 2,
          pointerEvents: 'none',
        }}
      />
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        height: 2,
        background: '#007fd4',
        pointerEvents: 'none',
        zIndex: 1,
        ...(position === 'before' ? { top: -1 } : { bottom: -1 }),
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: -2,
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: '#007fd4',
        }}
      />
    </div>
  );
};
