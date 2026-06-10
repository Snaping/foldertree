import React, { memo } from 'react';
import type { FlatRow } from '../../types';
import { INDENT_WIDTH, ROW_HEIGHT } from '../../utils/constants';
import { ChevronIcon } from '../Icons/ChevronIcon';
import { FolderIcon } from '../Icons/FolderIcon';
import { FileIcon } from '../Icons/FileIcon';
import { DropIndicator } from '../DropIndicator/DropIndicator';
import { InlineRename } from '../InlineRename/InlineRename';

interface TreeNodeRowProps {
  row: FlatRow;
  isSelected: boolean;
  isFocused: boolean;
  isEditing: boolean;
  editingMode: 'rename' | 'new-file' | 'new-folder' | null;
  isDragOver: boolean;
  dropPosition: 'before' | 'after' | 'inside' | null;
  onToggle: (id: string) => void;
  onSelect: (id: string, multi: boolean) => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onRenameCommit: (id: string, newName: string) => void;
  onRenameCancel: () => void;
}

export const TreeNodeRow: React.FC<TreeNodeRowProps> = memo(
  ({
    row,
    isSelected,
    isFocused,
    isEditing,
    editingMode,
    dropPosition,
    onToggle,
    onSelect,
    onContextMenu,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
    onDragEnd,
    onRenameCommit,
    onRenameCancel,
  }) => {
    const isDir = row.type === 'directory';
    const paddingLeft = row.depth * INDENT_WIDTH + 4;

    let background = 'transparent';
    if (isSelected && isFocused) background = '#094771';
    else if (isSelected) background = '#37373d';
    else if (isFocused) background = '#04395e';

    const handleClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      onSelect(row.id, e.ctrlKey || e.metaKey);
    };

    const handleDoubleClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isDir) {
        onToggle(row.id);
      }
    };

    const handleChevronClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isDir) onToggle(row.id);
    };

    if (isEditing && editingMode === 'rename') {
      return (
        <div
          style={{
            height: ROW_HEIGHT,
            display: 'flex',
            alignItems: 'center',
            background: '#252526',
          }}
        >
          <InlineRename
            initialValue={row.name}
            mode="rename"
            depth={row.depth}
            onCommit={(val) => onRenameCommit(row.id, val)}
            onCancel={onRenameCancel}
          />
        </div>
      );
    }

    return (
      <div
        role="treeitem"
        aria-level={row.depth + 1}
        aria-expanded={isDir ? row.isExpanded : undefined}
        aria-selected={isSelected}
        id={`tree-node-${row.id}`}
        draggable
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onDragEnd={onDragEnd}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onContextMenu={onContextMenu}
        style={{
          height: ROW_HEIGHT,
          display: 'flex',
          alignItems: 'center',
          paddingLeft,
          paddingRight: 8,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          position: 'relative',
          background,
          userSelect: 'none',
          outline: isFocused ? '1px solid #007fd4' : 'none',
          outlineOffset: -1,
        }}
        onMouseEnter={(e) => {
          if (!isSelected && !isFocused)
            e.currentTarget.style.background = '#2a2d2e';
        }}
        onMouseLeave={(e) => {
          if (!isSelected && !isFocused)
            e.currentTarget.style.background = 'transparent';
        }}
      >
        {/* Drop indicator */}
        {dropPosition && <DropIndicator position={dropPosition} />}

        {/* Chevron */}
        <span
          onClick={handleChevronClick}
          style={{
            width: 16,
            height: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            visibility: isDir ? 'visible' : 'hidden',
          }}
        >
          {isDir && <ChevronIcon expanded={row.isExpanded} />}
        </span>

        {/* Icon */}
        <span style={{ marginRight: 4, display: 'flex', flexShrink: 0 }}>
          {isDir ? (
            <FolderIcon open={row.isExpanded} />
          ) : (
            <FileIcon extension={row.extension} />
          )}
        </span>

        {/* Loading spinner */}
        {row.isLoading && (
          <span
            style={{
              width: 12,
              height: 12,
              border: '2px solid #555',
              borderTopColor: '#007fd4',
              borderRadius: '50%',
              animation: 'spin 0.6s linear infinite',
              marginRight: 4,
              flexShrink: 0,
            }}
          />
        )}

        {/* Name */}
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            flex: 1,
            fontSize: 13,
            lineHeight: `${ROW_HEIGHT}px`,
          }}
        >
          {row.name}
        </span>
      </div>
    );
  }
);

TreeNodeRow.displayName = 'TreeNodeRow';
