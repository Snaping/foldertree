// ============================================================
// FileTree Type Definitions
// ============================================================

export type NodeId = string;

/** Raw tree node data provided by the user */
export interface TreeNodeData {
  id: NodeId;
  name: string;
  type: 'file' | 'directory';
  children?: TreeNodeData[];
  /** Indicates the directory has children not yet loaded (lazy loading) */
  hasChildren?: boolean;
  meta?: Record<string, unknown>;
}

/** Internal augmented tree node used by TreeModel */
export interface TreeNode {
  id: NodeId;
  name: string;
  type: 'file' | 'directory';
  depth: number;
  parentId: NodeId | null;
  childrenIds: NodeId[];
  hasChildren: boolean;
  isLoading: boolean;
  extension: string;
  meta?: Record<string, unknown>;
}

/** Flattened row for virtual scroll rendering */
export interface FlatRow {
  node: TreeNode;
  index: number;
}

/** Drop position relative to a target row */
export type DropPosition = 'before' | 'inside' | 'after';

/** Drag payload stored in DataTransfer for cross-tree communication */
export interface DragPayload {
  sourceTreeId: string;
  nodeId: NodeId;
  nodeData: TreeNodeData;
}

/** Context menu item definition */
export interface MenuItemDef {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  separator?: boolean;
  action: (targetNodeId: NodeId) => void;
}

/** Configuration options for FileTree */
export interface FileTreeOptions {
  container: HTMLElement;
  treeId?: string;
  data?: TreeNodeData[];
  rowHeight?: number;
  indentWidth?: number;
  loadChildren?: (nodeId: NodeId) => Promise<TreeNodeData[]>;
  draggable?: boolean;
  acceptDrop?: boolean;
  contextMenuItems?: MenuItemDef[];
  persistence?: boolean;
  persistenceKey?: string;
  overscan?: number;
}

/** Event callbacks for FileTree */
export interface FileTreeEvents {
  onSelect?: (nodeId: NodeId, node: TreeNode) => void;
  onExpand?: (nodeId: NodeId, expanded: boolean) => void;
  onRename?: (nodeId: NodeId, oldName: string, newName: string) => void;
  onDelete?: (nodeId: NodeId, node: TreeNode) => void;
  onCreate?: (parentId: NodeId | null, name: string, type: 'file' | 'directory') => void;
  onDrop?: (payload: { sourceId: NodeId; targetId: NodeId; position: DropPosition }) => void;
  onExternalDrop?: (payload: DragPayload, targetId: NodeId, position: DropPosition) => void;
  onOpen?: (nodeId: NodeId, node: TreeNode) => void;
}
