import React from 'react';
import type { TreeAction, TreeState } from '../../types';
import type { Dispatch } from 'react';

interface ContextMenuProps {
  state: TreeState;
  dispatch: Dispatch<TreeAction>;
  onClose: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  state,
  dispatch,
  onClose,
}) => {
  const { contextMenu, nodes } = state;
  if (!contextMenu.visible) return null;

  const targetNode = contextMenu.targetId ? nodes[contextMenu.targetId] : null;
  const isDirectory = targetNode?.type === 'directory';
  const parentId = isDirectory
    ? contextMenu.targetId
    : targetNode?.parentId ?? null;

  const menuItems: Array<{
    label: string;
    shortcut?: string;
    danger?: boolean;
    separator?: boolean;
    action?: () => void;
  }> = [
    {
      label: 'New File',
      action: () => {
        dispatch({
          type: 'CREATE_NODE',
          parentId: parentId,
          name: 'untitled.txt',
          nodeType: 'file',
        });
        onClose();
      },
    },
    {
      label: 'New Folder',
      action: () => {
        dispatch({
          type: 'CREATE_NODE',
          parentId: parentId,
          name: 'new-folder',
          nodeType: 'directory',
        });
        onClose();
      },
    },
    { label: '', separator: true },
    {
      label: 'Rename',
      shortcut: 'F2',
      action: () => {
        if (contextMenu.targetId) {
          dispatch({
            type: 'START_EDITING',
            id: contextMenu.targetId,
            mode: 'rename',
          });
        }
        onClose();
      },
    },
    {
      label: 'Delete',
      shortcut: 'Del',
      danger: true,
      action: () => {
        if (contextMenu.targetId) {
          dispatch({ type: 'DELETE_NODE', id: contextMenu.targetId });
        }
        onClose();
      },
    },
    { label: '', separator: true },
    {
      label: 'Collapse All',
      action: () => {
        dispatch({ type: 'SET_EXPANDED', ids: [] });
        onClose();
      },
    },
  ];

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 999,
        }}
      />
      <div
        style={{
          position: 'fixed',
          left: contextMenu.x,
          top: contextMenu.y,
          zIndex: 1000,
          background: '#252526',
          border: '1px solid #454545',
          borderRadius: 4,
          padding: '4px 0',
          minWidth: 180,
          boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
          fontSize: 13,
        }}
      >
        {menuItems.map((item, i) => {
          if (item.separator) {
            return (
              <div
                key={i}
                style={{
                  height: 1,
                  background: '#454545',
                  margin: '4px 0',
                }}
              />
            );
          }

          const disabled =
            (item.label === 'Rename' || item.label === 'Delete') &&
            !contextMenu.targetId;

          return (
            <div
              key={i}
              onClick={() => !disabled && item.action?.()}
              style={{
                padding: '4px 24px 4px 12px',
                cursor: disabled ? 'default' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                height: 26,
                color: disabled
                  ? '#666'
                  : item.danger
                    ? '#f48771'
                    : '#cccccc',
                opacity: disabled ? 0.5 : 1,
              }}
              onMouseEnter={(e) => {
                if (!disabled)
                  e.currentTarget.style.background = item.danger
                    ? '#c72e2e'
                    : '#094771';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <span>{item.label}</span>
              {item.shortcut && (
                <span style={{ fontSize: 11, opacity: 0.6, marginLeft: 24 }}>
                  {item.shortcut}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
};
