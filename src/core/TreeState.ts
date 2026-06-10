// ============================================================
// TreeState — expansion, selection, and focus state management
// ============================================================

import type { NodeId } from '../types';
import { EventBus } from '../events';
import { EVENTS } from '../constants';

export class TreeState {
  private expandedIds = new Set<NodeId>();
  private selectedIds = new Set<NodeId>();
  private focusedId: NodeId | null = null;

  constructor(private eventBus: EventBus) {}

  // ── Expansion ──────────────────────────────────────────

  toggleExpand(id: NodeId): void {
    if (this.expandedIds.has(id)) {
      this.expandedIds.delete(id);
    } else {
      this.expandedIds.add(id);
    }
    this.eventBus.emit(EVENTS.STATE_EXPAND_CHANGE, id, this.expandedIds.has(id));
  }

  setExpanded(id: NodeId, expanded: boolean): void {
    const changed = expanded ? !this.expandedIds.has(id) : this.expandedIds.has(id);
    if (!changed) return;

    if (expanded) {
      this.expandedIds.add(id);
    } else {
      this.expandedIds.delete(id);
    }
    this.eventBus.emit(EVENTS.STATE_EXPAND_CHANGE, id, expanded);
  }

  isExpanded(id: NodeId): boolean {
    return this.expandedIds.has(id);
  }

  expandAll(ids: NodeId[]): void {
    for (const id of ids) {
      this.expandedIds.add(id);
    }
    this.eventBus.emit(EVENTS.STATE_EXPAND_CHANGE, null, true);
  }

  collapseAll(): void {
    this.expandedIds.clear();
    this.eventBus.emit(EVENTS.STATE_EXPAND_CHANGE, null, false);
  }

  getExpandedIds(): Set<NodeId> {
    return this.expandedIds;
  }

  // ── Selection ──────────────────────────────────────────

  select(id: NodeId, multi = false): void {
    if (!multi) {
      this.selectedIds.clear();
    }
    this.selectedIds.add(id);
    this.eventBus.emit(EVENTS.STATE_SELECT_CHANGE, id);
  }

  deselect(id: NodeId): void {
    this.selectedIds.delete(id);
    this.eventBus.emit(EVENTS.STATE_SELECT_CHANGE, id);
  }

  clearSelection(): void {
    this.selectedIds.clear();
    this.eventBus.emit(EVENTS.STATE_SELECT_CHANGE, null);
  }

  isSelected(id: NodeId): boolean {
    return this.selectedIds.has(id);
  }

  getSelectedIds(): Set<NodeId> {
    return this.selectedIds;
  }

  // ── Focus ──────────────────────────────────────────────

  setFocus(id: NodeId | null): void {
    if (this.focusedId === id) return;
    this.focusedId = id;
    this.eventBus.emit(EVENTS.STATE_FOCUS_CHANGE, id);
  }

  getFocusedId(): NodeId | null {
    return this.focusedId;
  }

  // ── Serialization ──────────────────────────────────────

  getExpandedSnapshot(): NodeId[] {
    return Array.from(this.expandedIds);
  }

  restoreExpanded(ids: NodeId[]): void {
    this.expandedIds.clear();
    for (const id of ids) {
      this.expandedIds.add(id);
    }
    this.eventBus.emit(EVENTS.STATE_EXPAND_CHANGE, null, true);
  }
}
