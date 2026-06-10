// ============================================================
// DragDrop — HTML5 drag and drop with cross-tree support
// ============================================================

import type { NodeId, DropPosition, DragPayload, TreeNodeData } from '../types';
import { TreeModel } from '../core/TreeModel';
import { TreeState } from '../core/TreeState';
import { EventBus } from '../events';
import { CSS, DRAG_MIME, DROP_EDGE_RATIO, AUTO_SCROLL_EDGE, AUTO_SCROLL_SPEED } from '../constants';

export interface DragDropCallbacks {
  onDrop?: (payload: { sourceId: NodeId; targetId: NodeId; position: DropPosition }) => void;
  onExternalDrop?: (payload: DragPayload, targetId: NodeId, position: DropPosition) => void;
}

export class DragDrop {
  private scrollContainer: HTMLElement | null = null;
  private treeId: string;
  private dragGhost: HTMLElement | null = null;
  private currentDropTarget: HTMLElement | null = null;
  private autoScrollRAF = 0;
  private draggedNodeId: NodeId | null = null;

  constructor(
    private model: TreeModel,
    private state: TreeState,
    _eventBus: EventBus,
    treeId: string,
    private callbacks: DragDropCallbacks,
  ) {
    this.treeId = treeId;
  }

  enable(scrollContainer: HTMLElement): void {
    this.scrollContainer = scrollContainer;
    scrollContainer.addEventListener('dragstart', this.onDragStart);
    scrollContainer.addEventListener('dragover', this.onDragOver);
    scrollContainer.addEventListener('dragleave', this.onDragLeave);
    scrollContainer.addEventListener('drop', this.onDrop);
    scrollContainer.addEventListener('dragend', this.onDragEnd);
  }

  disable(): void {
    if (!this.scrollContainer) return;
    this.scrollContainer.removeEventListener('dragstart', this.onDragStart);
    this.scrollContainer.removeEventListener('dragover', this.onDragOver);
    this.scrollContainer.removeEventListener('dragleave', this.onDragLeave);
    this.scrollContainer.removeEventListener('drop', this.onDrop);
    this.scrollContainer.removeEventListener('dragend', this.onDragEnd);
  }

  destroy(): void {
    this.disable();
    this.removeDragGhost();
    if (this.autoScrollRAF) cancelAnimationFrame(this.autoScrollRAF);
    this.scrollContainer = null;
  }

  // ── Event handlers ─────────────────────────────────────

  private onDragStart = (e: DragEvent): void => {
    const rowEl = (e.target as HTMLElement).closest(`.${CSS.ROW}`) as HTMLElement;
    if (!rowEl) return;

    const nodeId = rowEl.getAttribute('data-node-id');
    if (!nodeId) return;

    this.draggedNodeId = nodeId;
    const node = this.model.getNode(nodeId);
    if (!node) return;

    // Set drag data
    const subtree = this.model.serializeSubtree(nodeId);
    const payload: DragPayload = {
      sourceTreeId: this.treeId,
      nodeId,
      nodeData: subtree as TreeNodeData,
    };

    e.dataTransfer!.setData(DRAG_MIME, JSON.stringify(payload));
    e.dataTransfer!.setData('text/plain', node.name);
    e.dataTransfer!.effectAllowed = 'move';

    // Create drag ghost
    this.createDragGhost(node.name);
    if (this.dragGhost) {
      e.dataTransfer!.setDragImage(this.dragGhost, 0, 0);
    }

    // Visual feedback on dragged row
    rowEl.classList.add(CSS.ROW_DRAGGING);
  };

  private onDragOver = (e: DragEvent): void => {
    // Check if we have our custom MIME type
    if (!e.dataTransfer?.types.includes(DRAG_MIME)) return;

    e.preventDefault();
    e.dataTransfer!.dropEffect = 'move';

    // Find target row
    const rowEl = (e.target as HTMLElement).closest(`.${CSS.ROW}`) as HTMLElement;
    if (!rowEl) {
      this.clearDropIndicator();
      return;
    }

    const targetId = rowEl.getAttribute('data-node-id');
    if (!targetId) return;

    // Don't allow drop on self
    if (targetId === this.draggedNodeId) {
      this.clearDropIndicator();
      return;
    }

    // Calculate drop position
    const position = this.calculateDropPosition(e, rowEl);

    // Update visual indicator
    this.clearDropIndicator();
    this.currentDropTarget = rowEl;

    switch (position) {
      case 'before':
        rowEl.classList.add(CSS.ROW_DROP_BEFORE);
        break;
      case 'inside':
        rowEl.classList.add(CSS.ROW_DROP_INSIDE);
        break;
      case 'after':
        rowEl.classList.add(CSS.ROW_DROP_AFTER);
        break;
    }

    // Auto-scroll at edges
    this.autoScroll(e);
  };

  private onDragLeave = (e: DragEvent): void => {
    const rowEl = (e.target as HTMLElement).closest(`.${CSS.ROW}`) as HTMLElement;
    if (rowEl) {
      // Only clear if actually leaving the row (not entering a child)
      const related = e.relatedTarget as HTMLElement;
      if (!rowEl.contains(related)) {
        this.clearRowDropClasses(rowEl);
      }
    }
  };

  private onDrop = (e: DragEvent): void => {
    e.preventDefault();
    this.clearDropIndicator();
    this.stopAutoScroll();

    const raw = e.dataTransfer?.getData(DRAG_MIME);
    if (!raw) return;

    const rowEl = (e.target as HTMLElement).closest(`.${CSS.ROW}`) as HTMLElement;
    if (!rowEl) return;

    const targetId = rowEl.getAttribute('data-node-id');
    if (!targetId) return;

    const position = this.calculateDropPosition(e, rowEl);
    const payload: DragPayload = JSON.parse(raw);

    if (payload.sourceTreeId === this.treeId) {
      // Same-tree drag
      if (payload.nodeId === targetId) return;

      // Validate: can't drop into own subtree
      if (this.model.isAncestor(targetId, payload.nodeId)) return;

      this.handleInternalDrop(payload.nodeId, targetId, position);
      this.callbacks.onDrop?.({
        sourceId: payload.nodeId,
        targetId,
        position,
      });
    } else {
      // Cross-tree drag
      this.callbacks.onExternalDrop?.(payload, targetId, position);
    }
  };

  private onDragEnd = (_e: DragEvent): void => {
    // Remove dragging class from all rows
    this.scrollContainer
      ?.querySelectorAll(`.${CSS.ROW_DRAGGING}`)
      .forEach((el) => el.classList.remove(CSS.ROW_DRAGGING));

    this.draggedNodeId = null;
    this.clearDropIndicator();
    this.removeDragGhost();
    this.stopAutoScroll();
  };

  // ── Internal helpers ───────────────────────────────────

  private handleInternalDrop(sourceId: NodeId, targetId: NodeId, position: DropPosition): void {
    const targetNode = this.model.getNode(targetId);
    if (!targetNode) return;

    if (position === 'inside' && targetNode.type === 'directory') {
      this.model.moveNode(sourceId, targetId);
      this.state.setExpanded(targetId, true);
    } else if (position === 'before' || position === 'after') {
      const parentId = targetNode.parentId;
      if (parentId) {
        const parent = this.model.getNode(parentId);
        if (parent) {
          const targetIndex = parent.childrenIds.indexOf(targetId);
          const insertIndex = position === 'after' ? targetIndex + 1 : targetIndex;
          this.model.moveNode(sourceId, parentId, insertIndex);
        }
      }
    }
  }

  private calculateDropPosition(e: DragEvent, rowEl: HTMLElement): DropPosition {
    const rect = rowEl.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const height = rect.height;
    const edgeSize = height * DROP_EDGE_RATIO;

    const targetId = rowEl.getAttribute('data-node-id');
    const targetNode = targetId ? this.model.getNode(targetId) : null;

    if (y < edgeSize) return 'before';
    if (y > height - edgeSize) return 'after';

    // Middle zone: 'inside' only if target is a directory
    if (targetNode?.type === 'directory') return 'inside';
    return y < height / 2 ? 'before' : 'after';
  }

  private clearDropIndicator(): void {
    if (this.currentDropTarget) {
      this.clearRowDropClasses(this.currentDropTarget);
      this.currentDropTarget = null;
    }
  }

  private clearRowDropClasses(el: HTMLElement): void {
    el.classList.remove(CSS.ROW_DROP_BEFORE, CSS.ROW_DROP_INSIDE, CSS.ROW_DROP_AFTER);
  }

  private autoScroll(e: DragEvent): void {
    if (!this.scrollContainer) return;

    const rect = this.scrollContainer.getBoundingClientRect();
    const topEdge = e.clientY - rect.top;
    const bottomEdge = rect.bottom - e.clientY;

    const doScroll = () => {
      if (!this.scrollContainer) return;
      if (topEdge < AUTO_SCROLL_EDGE) {
        this.scrollContainer.scrollTop -= AUTO_SCROLL_SPEED;
      } else if (bottomEdge < AUTO_SCROLL_EDGE) {
        this.scrollContainer.scrollTop += AUTO_SCROLL_SPEED;
      }
    };

    this.stopAutoScroll();
    if (topEdge < AUTO_SCROLL_EDGE || bottomEdge < AUTO_SCROLL_EDGE) {
      const loop = () => {
        doScroll();
        this.autoScrollRAF = requestAnimationFrame(loop);
      };
      this.autoScrollRAF = requestAnimationFrame(loop);
    }
  }

  private stopAutoScroll(): void {
    if (this.autoScrollRAF) {
      cancelAnimationFrame(this.autoScrollRAF);
      this.autoScrollRAF = 0;
    }
  }

  private createDragGhost(name: string): void {
    this.removeDragGhost();
    const ghost = document.createElement('div');
    ghost.className = 'ft-drag-ghost';
    ghost.textContent = name;
    document.body.appendChild(ghost);
    this.dragGhost = ghost;
  }

  private removeDragGhost(): void {
    if (this.dragGhost) {
      this.dragGhost.remove();
      this.dragGhost = null;
    }
  }
}
