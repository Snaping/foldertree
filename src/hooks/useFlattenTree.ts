import { useMemo } from 'react';
import { useTreeContext } from '../store/TreeContext';
import { flattenTree } from '../utils/flattenTree';
import type { FlatRow } from '../types';

export function useFlattenTree(): FlatRow[] {
  const { state } = useTreeContext();
  return useMemo(
    () => flattenTree(state.nodes, state.rootIds, state.expandedIds),
    [state.nodes, state.rootIds, state.expandedIds, state.flatVersion]
  );
}
