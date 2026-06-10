import type { TreeState, TreeAction } from '../types';
import {
  toggleExpand,
  expandNode,
  collapseNode,
  selectNode,
  moveNode,
  deleteNode,
  createNode,
  renameNode,
} from '../utils/treeOps';

export function treeReducer(state: TreeState, action: TreeAction): TreeState {
  switch (action.type) {
    case 'TOGGLE_EXPAND':
      return toggleExpand(state, action.id);

    case 'EXPAND':
      return expandNode(state, action.id);

    case 'COLLAPSE':
      return collapseNode(state, action.id);

    case 'SET_EXPANDED':
      return {
        ...state,
        expandedIds: new Set(action.ids),
        flatVersion: state.flatVersion + 1,
      };

    case 'SELECT':
      return selectNode(state, action.id, action.multi ?? false);

    case 'SELECT_ALL':
      return { ...state, selectedIds: new Set(action.ids) };

    case 'CLEAR_SELECTION':
      return { ...state, selectedIds: new Set() };

    case 'FOCUS':
      return { ...state, focusedId: action.id };

    case 'MOVE_NODE':
      return moveNode(state, action.sourceId, action.targetId, action.position);

    case 'DELETE_NODE':
      return deleteNode(state, action.id);

    case 'CREATE_NODE':
      return createNode(state, action.parentId, action.name, action.nodeType, action.insertBeforeId);

    case 'RENAME_NODE':
      return renameNode(state, action.id, action.newName);

    case 'START_EDITING':
      return { ...state, editingId: action.id, editingMode: action.mode };

    case 'STOP_EDITING':
      return { ...state, editingId: null, editingMode: null };

    case 'SHOW_CONTEXT_MENU':
      return {
        ...state,
        contextMenu: {
          visible: true,
          x: action.x,
          y: action.y,
          targetId: action.targetId,
        },
      };

    case 'HIDE_CONTEXT_MENU':
      return {
        ...state,
        contextMenu: { ...state.contextMenu, visible: false },
      };

    case 'SET_DRAG_SOURCE':
      return { ...state, dragSourceId: action.id };

    case 'SET_DROP_TARGET':
      return { ...state, dropTargetId: action.id, dropPosition: action.position };

    case 'SET_CHILDREN': {
      const nodes = { ...state.nodes };
      const parent = { ...nodes[action.parentId] };
      const childIds: string[] = [];
      for (const child of action.children) {
        nodes[child.id] = { ...child, depth: parent.depth + 1 };
        childIds.push(child.id);
      }
      parent.children = [...(parent.children || []), ...childIds];
      parent.isLoaded = true;
      parent.isLoading = false;
      nodes[action.parentId] = parent;
      return { ...state, nodes, flatVersion: state.flatVersion + 1 };
    }

    case 'SET_LOADING': {
      const node = state.nodes[action.id];
      if (!node) return state;
      return {
        ...state,
        nodes: { ...state.nodes, [action.id]: { ...node, isLoading: action.loading } },
      };
    }

    case 'LOAD_INITIAL':
      return {
        ...state,
        nodes: action.nodes,
        rootIds: action.rootIds,
        expandedIds: action.expandedIds ? new Set(action.expandedIds) : new Set(),
        flatVersion: state.flatVersion + 1,
      };

    default:
      return state;
  }
}
