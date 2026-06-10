import React from 'react';

export const FolderIcon: React.FC<{ open?: boolean }> = ({ open }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
    {open ? (
      <path
        d="M1.5 3h4l1.5 1.5H14v1H3.5L1.5 12V3zm1 2.5L4.5 13h10l-2-7.5H2.5z"
        fill="#dcb67a"
      />
    ) : (
      <path
        d="M1.5 3h4l1.5 1.5H14.5v9h-13V3zm1 1v8h11V5.5H7.5L6 4H2.5z"
        fill="#c09553"
      />
    )}
  </svg>
);
