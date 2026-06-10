import type { FlatRow, NodeRecord } from '../types';

/**
 * Flatten tree into visible rows using iterative DFS with a stack.
 * Only visits expanded subtrees — O(visible_rows), not O(total_nodes).
 */
export function flattenTree(
  nodes: NodeRecord,
  rootIds: string[],
  expandedIds: Set<string>
): FlatRow[] {
  const result: FlatRow[] = [];
  const stack: Array<{ id: string; depth: number }> = [];

  // Seed stack in reverse so first root is popped first
  for (let i = rootIds.length - 1; i >= 0; i--) {
    stack.push({ id: rootIds[i], depth: 0 });
  }

  while (stack.length > 0) {
    const { id, depth } = stack.pop()!;
    const node = nodes[id];
    if (!node) continue;

    const isExpanded =
      node.type === 'directory' && expandedIds.has(id);

    result.push({
      id,
      depth,
      type: node.type,
      name: node.name,
      isExpanded,
      isLoaded: node.isLoaded ?? true,
      isLoading: node.isLoading ?? false,
      extension: node.extension,
      parentId: node.parentId,
      index: result.length,
    });

    if (isExpanded && node.children) {
      // Push children in reverse so first child is on top of stack
      for (let i = node.children.length - 1; i >= 0; i--) {
        stack.push({ id: node.children[i], depth: depth + 1 });
      }
    }
  }

  return result;
}
