import React from 'react';
import { getIconColor } from '../../data/iconMap';

export const FileIcon: React.FC<{ extension?: string }> = ({ extension }) => {
  const color = getIconColor(extension);
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
      <path
        d="M3 1h6l4 4v9a1 1 0 01-1 1H3a1 1 0 01-1-1V2a1 1 0 011-1z"
        fill={color}
        opacity="0.85"
      />
      <path d="M9 1v4h4" fill="none" stroke={color} strokeWidth="1" opacity="0.6" />
      {extension && (
        <text
          x="8"
          y="12"
          textAnchor="middle"
          fontSize="5"
          fill="white"
          fontWeight="bold"
          style={{ userSelect: 'none' }}
        >
          {extension.slice(0, 3).toUpperCase()}
        </text>
      )}
    </svg>
  );
};
