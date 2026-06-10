// ──────────────────────────────────────────
// Core Tree Node
// ──────────────────────────────────────────
export interface TreeNode {
  id: string;
  name: string;
  type: 'file' | 'directory';
  parentId: string | null;
  children?: string[];
  depth: number;
  isLoaded?: boolean;
  isLoading?: boolean;
  extension?: string;
}

// Flat record form for serialization
export type NodeRecord = Record<string, TreeNode>;

// ──────────────────────────────────────────
// Flattened Row (what virtual scroll renders)
// ──────────────────────────────────────────
export interface FlatRow {
  id: string;
  depth: number;
  type: 'file' | 'directory';
  name: string;
  isExpanded: boolean;
  isLoaded: boolean;
  isLoading: boolean;
  extension?: string;
  parentId: string | null;
  index: number;
}

// ──────────────────────────────────────────
// Tree State
// ──────────────────────────────────────────
export interface TreeState {
  nodes: NodeRecord;
  rootIds: string[];
  expandedIds: Set<string>;
  selectedIds: Set<string>;
  focusedId: string | null;
  contextMenu: {
    visible: boolean;
    x: number;
    y: number;
    targetId: string | null;
  };
  editingId: string | null;
  editingMode: 'rename' | 'new-file' | 'new-folder' | null;
  dragSourceId: string | null;
  dropTargetId: string | null;
  dropPosition: 'before' | 'after' | 'inside' | null;
  flatVersion: number;
}

// ──────────────────────────────────────────
// Reducer Actions
// ──────────────────────────────────────────
export type TreeAction =
  | { type: 'TOGGLE_EXPAND'; id: string }
  | { type: 'EXPAND'; id: string }
  | { type: 'COLLAPSE'; id: string }
  | { type: 'SET_EXPANDED'; ids: string[] }
  | { type: 'SELECT'; id: string; multi?: boolean }
  | { type: 'SELECT_ALL'; ids: string[] }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'FOCUS'; id: string | null }
  | { type: 'MOVE_NODE'; sourceId: string; targetId: string; position: 'before' | 'after' | 'inside' }
  | { type: 'DELETE_NODE'; id: string }
  | { type: 'CREATE_NODE'; parentId: string | null; name: string; nodeType: 'file' | 'directory'; insertBeforeId?: string }
  | { type: 'RENAME_NODE'; id: string; newName: string }
  | { type: 'START_EDITING'; id: string | null; mode: 'rename' | 'new-file' | 'new-folder' }
  | { type: 'STOP_EDITING' }
  | { type: 'SHOW_CONTEXT_MENU'; x: number; y: number; targetId: string | null }
  | { type: 'HIDE_CONTEXT_MENU' }
  | { type: 'SET_DRAG_SOURCE'; id: string | null }
  | { type: 'SET_DROP_TARGET'; id: string | null; position: 'before' | 'after' | 'inside' | null }
  | { type: 'SET_CHILDREN'; parentId: string; children: TreeNode[] }
  | { type: 'SET_LOADING'; id: string; loading: boolean }
  | { type: 'LOAD_INITIAL'; nodes: NodeRecord; rootIds: string[]; expandedIds?: string[] };

// ──────────────────────────────────────────
// Virtual Scroll
// ──────────────────────────────────────────
export interface VirtualScrollState {
  startIndex: number;
  endIndex: number;
  scrollTop: number;
  totalHeight: number;
  offsetY: number;
}

// ──────────────────────────────────────────
// Async loader
// ──────────────────────────────────────────
export type AsyncChildrenLoader = (nodeId: string) => Promise<TreeNode[]>;
