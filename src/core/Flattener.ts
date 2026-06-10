// ============================================================
// Flattener — converts nested tree into a flat array for
// virtual scroll rendering. Uses iterative DFS with explicit
// stack to avoid stack overflow on 100k+ nodes.
// ============================================================

import type { NodeId, TreeNode, FlatRow } from '../types';

export class Flattener {
  private cache: FlatRow[] | null = null;
  private dirty = true;

  invalidate(): void {
    this.dirty = true;
    this.cache = null;
  }

  flatten(
    rootIds: NodeId[],
    nodeMap: Map<NodeId, TreeNode>,
    expandedIds: Set<NodeId>,
  ): FlatRow[] {
    if (!this.dirty && this.cache) return this.cache;

    const result: FlatRow[] = [];
    // Iterative DFS using explicit stack (push in reverse for correct order)
    const stack: NodeId[] = [];
    for (let i = rootIds.length - 1; i >= 0; i--) {
      stack.push(rootIds[i]);
    }

    let index = 0;
    while (stack.length > 0) {
      const id = stack.pop()!;
      const node = nodeMap.get(id);
      if (!node) continue;

      result.push({ node, index: index++ });

      // If directory is expanded, push children in reverse order
      if (node.type === 'directory' && expandedIds.has(id) && node.childrenIds.length > 0) {
        for (let i = node.childrenIds.length - 1; i >= 0; i--) {
          stack.push(node.childrenIds[i]);
        }
      }
    }

    this.cache = result;
    this.dirty = false;
    return result;
  }

  getCached(): FlatRow[] | null {
    return this.cache;
  }

  /** Find the index of a node in the flattened list */
  findIndex(nodeId: NodeId): number {
    if (!this.cache) return -1;
    return this.cache.findIndex((row) => row.node.id === nodeId);
  }
}
