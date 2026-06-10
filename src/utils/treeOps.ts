import type { TreeState, NodeRecord, TreeNode } from '../types';
import { isValidDrop, collectDescendants } from './pathUtils';

function bumpVersion(state: TreeState): TreeState {
  return { ...state, flatVersion: state.flatVersion + 1 };
}

export function toggleExpand(state: TreeState, id: string): TreeState {
  const next = new Set(state.expandedIds);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return bumpVersion({ ...state, expandedIds: next });
}

export function expandNode(state: TreeState, id: string): TreeState {
  if (state.expandedIds.has(id)) return state;
  const next = new Set(state.expandedIds);
  next.add(id);
  return bumpVersion({ ...state, expandedIds: next });
}

export function collapseNode(state: TreeState, id: string): TreeState {
  if (!state.expandedIds.has(id)) return state;
  const next = new Set(state.expandedIds);
  next.delete(id);
  return bumpVersion({ ...state, expandedIds: next });
}

export function selectNode(state: TreeState, id: string, multi: boolean): TreeState {
  if (multi) {
    const next = new Set(state.selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return { ...state, selectedIds: next, focusedId: id };
  }
  return { ...state, selectedIds: new Set([id]), focusedId: id };
}

export function moveNode(
  state: TreeState,
  sourceId: string,
  targetId: string,
  position: 'before' | 'after' | 'inside'
): TreeState {
  if (!isValidDrop(sourceId, targetId, position, state.nodes)) return state;

  const nodes = { ...state.nodes };
  const source = { ...nodes[sourceId] };
  const target = nodes[targetId];
  if (!source || !target) return state;

  let rootIds = [...state.rootIds];

  // Remove source from old parent
  const oldParentId = source.parentId;
  if (oldParentId !== null) {
    const oldParent = { ...nodes[oldParentId] };
    oldParent.children = oldParent.children?.filter((c) => c !== sourceId);
    nodes[oldParentId] = oldParent;
  } else {
    rootIds = rootIds.filter((r) => r !== sourceId);
  }

  if (position === 'inside') {
    const newParent = { ...nodes[targetId] };
    if (!newParent.children) newParent.children = [];
    newParent.children = [...newParent.children, sourceId];
    nodes[targetId] = newParent;
    source.parentId = targetId;
    source.depth = target.depth + 1;
    nodes[sourceId] = source;
    updateDescendantDepths(sourceId, source.depth, nodes);
  } else {
    const targetParentId = target.parentId;
    if (targetParentId !== null) {
      const targetParent = { ...nodes[targetParentId] };
      const siblings = [...(targetParent.children || [])];
      const idx = siblings.indexOf(targetId);
      const insertIdx = position === 'before' ? idx : idx + 1;
      siblings.splice(insertIdx, 0, sourceId);
      targetParent.children = siblings;
      nodes[targetParentId] = targetParent;
      source.parentId = targetParentId;
      source.depth = target.depth;
    } else {
      // Target is root-level
      const idx = rootIds.indexOf(targetId);
      const insertIdx = position === 'before' ? idx : idx + 1;
      rootIds.splice(insertIdx, 0, sourceId);
      source.parentId = null;
      source.depth = 0;
    }
    nodes[sourceId] = source;
    updateDescendantDepths(sourceId, source.depth, nodes);
  }

  const expanded = new Set(state.expandedIds);
  if (position === 'inside') expanded.add(targetId);

  return bumpVersion({
    ...state,
    nodes,
    rootIds,
    expandedIds: expanded,
  });
}

function updateDescendantDepths(parentId: string, parentDepth: number, nodes: NodeRecord): void {
  const parent = nodes[parentId];
  if (!parent?.children) return;
  for (const childId of parent.children) {
    const child = nodes[childId];
    if (child) {
      const newDepth = parentDepth + 1;
      nodes[childId] = { ...child, depth: newDepth };
      updateDescendantDepths(childId, newDepth, nodes);
    }
  }
}

export function deleteNode(state: TreeState, id: string): TreeState {
  const toRemove = new Set(collectDescendants(id, state.nodes));
  const nodes = { ...state.nodes };

  const node = nodes[id];
  if (node?.parentId != null) {
    const parent = { ...nodes[node.parentId] };
    parent.children = parent.children?.filter((c) => c !== id);
    nodes[node.parentId] = parent;
  }

  for (const removeId of toRemove) {
    delete nodes[removeId];
  }

  const rootIds = state.rootIds.filter((r) => !toRemove.has(r));
  const expanded = new Set(state.expandedIds);
  const selected = new Set(state.selectedIds);
  for (const removeId of toRemove) {
    expanded.delete(removeId);
    selected.delete(removeId);
  }

  let focusedId = state.focusedId;
  if (focusedId && toRemove.has(focusedId)) {
    focusedId = node?.parentId ?? null;
    if (focusedId && !nodes[focusedId]) focusedId = null;
  }

  return bumpVersion({ ...state, nodes, rootIds, expandedIds: expanded, selectedIds: selected, focusedId });
}

export function createNode(
  state: TreeState,
  parentId: string | null,
  name: string,
  nodeType: 'file' | 'directory',
  insertBeforeId?: string
): TreeState {
  const id = `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const depth = parentId !== null ? (state.nodes[parentId]?.depth ?? 0) + 1 : 0;
  const ext = nodeType === 'file' ? name.split('.').pop() : undefined;

  const newNode: TreeNode = {
    id,
    name,
    type: nodeType,
    parentId,
    depth,
    children: nodeType === 'directory' ? [] : undefined,
    isLoaded: true,
    extension: ext,
  };

  const nodes = { ...state.nodes, [id]: newNode };
  let rootIds = [...state.rootIds];
  const expanded = new Set(state.expandedIds);

  if (parentId !== null) {
    const parent = { ...nodes[parentId] };
    const children = [...(parent.children || [])];
    if (insertBeforeId) {
      const idx = children.indexOf(insertBeforeId);
      if (idx !== -1) children.splice(idx, 0, id);
      else children.push(id);
    } else {
      children.push(id);
    }
    parent.children = children;
    nodes[parentId] = parent;
    expanded.add(parentId);
  } else {
    if (insertBeforeId) {
      const idx = rootIds.indexOf(insertBeforeId);
      if (idx !== -1) rootIds.splice(idx, 0, id);
      else rootIds.push(id);
    } else {
      rootIds.push(id);
    }
  }

  return bumpVersion({
    ...state,
    nodes,
    rootIds,
    expandedIds: expanded,
    editingId: id,
    editingMode: 'rename',
  });
}

export function renameNode(state: TreeState, id: string, newName: string): TreeState {
  if (!state.nodes[id]) return state;
  const node = { ...state.nodes[id], name: newName };
  if (node.type === 'file') {
    node.extension = newName.includes('.') ? newName.split('.').pop() : undefined;
  }
  return { ...state, nodes: { ...state.nodes, [id]: node } };
}
