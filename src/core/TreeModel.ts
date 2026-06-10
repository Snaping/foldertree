// ============================================================
// TreeModel — tree data structure and CRUD operations
// ============================================================

import type { NodeId, TreeNode, TreeNodeData } from '../types';
import { EventBus } from '../events';
import { EVENTS } from '../constants';

export class TreeModel {
  private nodeMap = new Map<NodeId, TreeNode>();
  private rootIds: NodeId[] = [];

  constructor(private eventBus: EventBus) {}

  // ── Build ──────────────────────────────────────────────

  build(data: TreeNodeData[]): void {
    this.nodeMap.clear();
    this.rootIds = [];
    for (const item of data) {
      this.buildNode(item, null, 0);
    }
    this.sortChildren(null);
    this.eventBus.emit(EVENTS.MODEL_CHANGE);
  }

  private buildNode(data: TreeNodeData, parentId: NodeId | null, depth: number): TreeNode {
    const ext = data.type === 'file' ? this.extractExtension(data.name) : '';
    const node: TreeNode = {
      id: data.id,
      name: data.name,
      type: data.type,
      depth,
      parentId,
      childrenIds: [],
      hasChildren: data.hasChildren ?? false,
      isLoading: false,
      extension: ext,
      meta: data.meta,
    };

    this.nodeMap.set(node.id, node);

    if (parentId === null) {
      this.rootIds.push(node.id);
    } else {
      this.nodeMap.get(parentId)!.childrenIds.push(node.id);
    }

    if (data.children) {
      for (const child of data.children) {
        this.buildNode(child, node.id, depth + 1);
      }
      if (data.children.length > 0) {
        node.hasChildren = false; // already loaded
      }
    }

    return node;
  }

  // ── Queries ────────────────────────────────────────────

  getNode(id: NodeId): TreeNode | undefined {
    return this.nodeMap.get(id);
  }

  getParent(id: NodeId): TreeNode | null {
    const node = this.nodeMap.get(id);
    if (!node || node.parentId === null) return null;
    return this.nodeMap.get(node.parentId) ?? null;
  }

  getPath(id: NodeId): TreeNode[] {
    const path: TreeNode[] = [];
    let current = this.nodeMap.get(id);
    while (current) {
      path.unshift(current);
      current = current.parentId ? this.nodeMap.get(current.parentId) : undefined;
    }
    return path;
  }

  getRootIds(): NodeId[] {
    return this.rootIds;
  }

  getNodeMap(): Map<NodeId, TreeNode> {
    return this.nodeMap;
  }

  getChildren(id: NodeId): TreeNode[] {
    const node = this.nodeMap.get(id);
    if (!node) return [];
    return node.childrenIds.map((cid) => this.nodeMap.get(cid)!).filter(Boolean);
  }

  /** Check if ancestorId is an ancestor of nodeId */
  isAncestor(nodeId: NodeId, ancestorId: NodeId): boolean {
    let current = this.nodeMap.get(nodeId);
    while (current) {
      if (current.parentId === ancestorId) return true;
      current = current.parentId ? this.nodeMap.get(current.parentId) : undefined;
    }
    return false;
  }

  // ── Mutations ──────────────────────────────────────────

  addNode(parentId: NodeId | null, data: TreeNodeData, index?: number): TreeNode {
    const depth = parentId ? (this.nodeMap.get(parentId)!.depth + 1) : 0;
    const ext = data.type === 'file' ? this.extractExtension(data.name) : '';

    const node: TreeNode = {
      id: data.id,
      name: data.name,
      type: data.type,
      depth,
      parentId,
      childrenIds: [],
      hasChildren: data.hasChildren ?? false,
      isLoading: false,
      extension: ext,
      meta: data.meta,
    };

    this.nodeMap.set(node.id, node);

    if (parentId === null) {
      if (index !== undefined) {
        this.rootIds.splice(index, 0, node.id);
      } else {
        this.rootIds.push(node.id);
      }
      this.sortChildren(null);
    } else {
      const parent = this.nodeMap.get(parentId)!;
      if (index !== undefined) {
        parent.childrenIds.splice(index, 0, node.id);
      } else {
        parent.childrenIds.push(node.id);
      }
      this.sortChildren(parentId);
    }

    this.eventBus.emit(EVENTS.MODEL_CHANGE);
    return node;
  }

  removeNode(id: NodeId): void {
    const node = this.nodeMap.get(id);
    if (!node) return;

    // Recursively remove children
    const removeRecursive = (nodeId: NodeId) => {
      const n = this.nodeMap.get(nodeId);
      if (!n) return;
      for (const childId of [...n.childrenIds]) {
        removeRecursive(childId);
      }
      this.nodeMap.delete(nodeId);
    };

    // Remove from parent's childrenIds
    if (node.parentId === null) {
      this.rootIds = this.rootIds.filter((rid) => rid !== id);
    } else {
      const parent = this.nodeMap.get(node.parentId);
      if (parent) {
        parent.childrenIds = parent.childrenIds.filter((cid) => cid !== id);
      }
    }

    removeRecursive(id);
    this.eventBus.emit(EVENTS.MODEL_CHANGE);
  }

  moveNode(id: NodeId, newParentId: NodeId, index?: number): void {
    const node = this.nodeMap.get(id);
    if (!node) return;
    if (id === newParentId) return;
    if (this.isAncestor(newParentId, id)) return; // Can't move into own subtree

    // Remove from old parent
    if (node.parentId === null) {
      this.rootIds = this.rootIds.filter((rid) => rid !== id);
    } else {
      const oldParent = this.nodeMap.get(node.parentId);
      if (oldParent) {
        oldParent.childrenIds = oldParent.childrenIds.filter((cid) => cid !== id);
      }
    }

    // Add to new parent
    const newParent = this.nodeMap.get(newParentId);
    if (newParent) {
      if (index !== undefined) {
        newParent.childrenIds.splice(index, 0, id);
      } else {
        newParent.childrenIds.push(id);
      }
      node.parentId = newParentId;
      this.updateDepthRecursive(node, newParent.depth + 1);
      this.sortChildren(newParentId);
    }

    this.eventBus.emit(EVENTS.MODEL_CHANGE);
  }

  renameNode(id: NodeId, newName: string): void {
    const node = this.nodeMap.get(id);
    if (!node) return;
    node.name = newName;
    if (node.type === 'file') {
      node.extension = this.extractExtension(newName);
    }
    // Re-sort siblings
    this.sortChildren(node.parentId);
    this.eventBus.emit(EVENTS.MODEL_CHANGE);
  }

  setChildren(parentId: NodeId, children: TreeNodeData[]): void {
    const parent = this.nodeMap.get(parentId);
    if (!parent) return;

    // Remove existing children
    for (const childId of [...parent.childrenIds]) {
      this.removeSubtreeOnly(childId);
    }
    parent.childrenIds = [];

    // Add new children
    for (const child of children) {
      this.buildNode(child, parentId, parent.depth + 1);
    }

    parent.hasChildren = false;
    parent.isLoading = false;
    this.sortChildren(parentId);
    this.eventBus.emit(EVENTS.MODEL_CHANGE);
  }

  setLoading(id: NodeId, loading: boolean): void {
    const node = this.nodeMap.get(id);
    if (node) {
      node.isLoading = loading;
      this.eventBus.emit(EVENTS.MODEL_CHANGE);
    }
  }

  /** Serialize a subtree into TreeNodeData format (for cross-tree drag) */
  serializeSubtree(id: NodeId): TreeNodeData | null {
    const node = this.nodeMap.get(id);
    if (!node) return null;

    const data: TreeNodeData = {
      id: node.id,
      name: node.name,
      type: node.type,
      meta: node.meta,
    };

    if (node.childrenIds.length > 0) {
      data.children = node.childrenIds
        .map((cid) => this.serializeSubtree(cid))
        .filter(Boolean) as TreeNodeData[];
    } else if (node.hasChildren) {
      data.hasChildren = true;
    }

    return data;
  }

  // ── Sorting ────────────────────────────────────────────

  sortChildren(parentId: NodeId | null): void {
    const ids = parentId === null ? this.rootIds : this.nodeMap.get(parentId)?.childrenIds;
    if (!ids) return;

    ids.sort((a, b) => {
      const na = this.nodeMap.get(a)!;
      const nb = this.nodeMap.get(b)!;
      // Directories first
      if (na.type !== nb.type) {
        return na.type === 'directory' ? -1 : 1;
      }
      return na.name.localeCompare(nb.name, undefined, { sensitivity: 'base' });
    });
  }

  // ── Helpers ────────────────────────────────────────────

  private extractExtension(name: string): string {
    const dot = name.lastIndexOf('.');
    return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
  }

  private updateDepthRecursive(node: TreeNode, newDepth: number): void {
    node.depth = newDepth;
    for (const childId of node.childrenIds) {
      const child = this.nodeMap.get(childId);
      if (child) {
        this.updateDepthRecursive(child, newDepth + 1);
      }
    }
  }

  private removeSubtreeOnly(id: NodeId): void {
    const node = this.nodeMap.get(id);
    if (!node) return;
    for (const childId of node.childrenIds) {
      this.removeSubtreeOnly(childId);
    }
    this.nodeMap.delete(id);
  }
}
