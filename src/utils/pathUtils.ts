import type { NodeRecord } from '../types';

/**
 * Check if ancestorId is an ancestor of descendantId.
 */
export function isAncestor(
  ancestorId: string,
  descendantId: string,
  nodes: NodeRecord
): boolean {
  let current: string | null = nodes[descendantId]?.parentId ?? null;
  while (current !== null) {
    if (current === ancestorId) return true;
    current = nodes[current]?.parentId ?? null;
  }
  return false;
}

/**
 * Check if a drop is valid (prevent moving parent into own child).
 */
export function isValidDrop(
  sourceId: string,
  targetId: string,
  position: 'before' | 'after' | 'inside',
  nodes: NodeRecord
): boolean {
  if (sourceId === targetId) return false;
  if (position === 'inside') {
    if (isAncestor(sourceId, targetId, nodes)) return false;
  }
  return true;
}

/**
 * Get the path from root to a given node.
 */
export function getNodePath(nodeId: string, nodes: NodeRecord): string[] {
  const path: string[] = [];
  let current: string | null = nodeId;
  while (current !== null) {
    path.unshift(current);
    current = nodes[current]?.parentId ?? null;
  }
  return path;
}

/**
 * Collect all descendant IDs of a node (including the node itself).
 */
export function collectDescendants(nodeId: string, nodes: NodeRecord): string[] {
  const result: string[] = [nodeId];
  const node = nodes[nodeId];
  if (node?.children) {
    for (const childId of node.children) {
      result.push(...collectDescendants(childId, nodes));
    }
  }
  return result;
}
