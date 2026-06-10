import React, { useRef, useEffect, useState } from 'react';

interface InlineRenameProps {
  initialValue: string;
  mode: 'rename' | 'new-file' | 'new-folder';
  onCommit: (value: string) => void;
  onCancel: () => void;
  depth: number;
}

export const InlineRename: React.FC<InlineRenameProps> = ({
  initialValue,
  mode,
  onCommit,
  onCancel,
  depth,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.focus();

    if (mode === 'rename') {
      const dotIndex = initialValue.lastIndexOf('.');
      if (dotIndex > 0) {
        input.setSelectionRange(0, dotIndex);
      } else {
        input.select();
      }
    } else {
      input.select();
    }
  }, [initialValue, mode]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      e.preventDefault();
      const trimmed = value.trim();
      if (trimmed) onCommit(trimmed);
      else onCancel();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  const handleBlur = () => {
    const trimmed = value.trim();
    if (trimmed) onCommit(trimmed);
    else onCancel();
  };

  return (
    <input
      ref={inputRef}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      style={{
        height: 20,
        padding: '0 4px',
        border: '1px solid #007fd4',
        background: '#3c3c3c',
        color: '#cccccc',
        fontSize: 13,
        fontFamily: 'inherit',
        outline: 'none',
        borderRadius: 2,
        marginLeft: depth * 16 + 32,
        width: 'calc(100% - ' + (depth * 16 + 40) + 'px)',
        maxWidth: 300,
      }}
    />
  );
};
