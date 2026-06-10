// ============================================================
// KeyboardNav — keyboard navigation for the file tree
// ============================================================

import type { NodeId, FlatRow } from '../types';
import { TreeModel } from '../core/TreeModel';
import { TreeState } from '../core/TreeState';
import { Flattener } from '../core/Flattener';
import { EventBus } from '../events';
import { EVENTS } from '../constants';

export class KeyboardNav {
  private scrollContainer: HTMLElement | null = null;
  private getFlatList: () => FlatRow[];

  constructor(
    private model: TreeModel,
    private state: TreeState,
    _flattener: Flattener,
    private eventBus: EventBus,
    flatListGetter: () => FlatRow[],
  ) {
    this.getFlatList = flatListGetter;
  }

  enable(scrollContainer: HTMLElement): void {
    this.scrollContainer = scrollContainer;
    scrollContainer.addEventListener('keydown', this.onKeyDown);
  }

  disable(): void {
    this.scrollContainer?.removeEventListener('keydown', this.onKeyDown);
  }

  destroy(): void {
    this.disable();
    this.scrollContainer = null;
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    // Don't handle if typing in an input (inline edit)
    if ((e.target as HTMLElement).tagName === 'INPUT') return;

    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        this.moveFocus(-1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        this.moveFocus(1);
        break;
      case 'ArrowRight':
        e.preventDefault();
        this.expandOrEnter();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        this.collapseOrParent();
        break;
      case 'Enter':
        e.preventDefault();
        this.activateFocused();
        break;
      case ' ':
        e.preventDefault();
        this.selectFocused();
        break;
      case 'Home':
        e.preventDefault();
        this.focusFirst();
        break;
      case 'End':
        e.preventDefault();
        this.focusLast();
        break;
      case 'F2':
        e.preventDefault();
        this.triggerRename();
        break;
      case 'Delete':
        e.preventDefault();
        this.triggerDelete();
        break;
    }
  };

  private moveFocus(delta: number): void {
    const flatList = this.getFlatList();
    if (flatList.length === 0) return;

    const focusedId = this.state.getFocusedId();
    let currentIndex = -1;

    if (focusedId) {
      currentIndex = flatList.findIndex((r) => r.node.id === focusedId);
    }

    let newIndex = currentIndex + delta;
    if (newIndex < 0) newIndex = 0;
    if (newIndex >= flatList.length) newIndex = flatList.length - 1;

    const newNode = flatList[newIndex];
    if (newNode) {
      this.state.setFocus(newNode.node.id);
      this.state.select(newNode.node.id);
      this.eventBus.emit(EVENTS.SCROLL_TO_NODE, newNode.node.id);
    }
  }

  private expandOrEnter(): void {
    const focusedId = this.state.getFocusedId();
    if (!focusedId) return;

    const node = this.model.getNode(focusedId);
    if (!node) return;

    if (node.type === 'directory') {
      if (!this.state.isExpanded(focusedId)) {
        this.state.setExpanded(focusedId, true);
      } else {
        // Already expanded: move focus to first child
        const flatList = this.getFlatList();
        const idx = flatList.findIndex((r) => r.node.id === focusedId);
        if (idx >= 0 && idx + 1 < flatList.length) {
          const nextNode = flatList[idx + 1];
          if (nextNode.node.parentId === focusedId) {
            this.state.setFocus(nextNode.node.id);
            this.state.select(nextNode.node.id);
            this.eventBus.emit(EVENTS.SCROLL_TO_NODE, nextNode.node.id);
          }
        }
      }
    } else {
      this.eventBus.emit(EVENTS.NODE_OPEN, focusedId);
    }
  }

  private collapseOrParent(): void {
    const focusedId = this.state.getFocusedId();
    if (!focusedId) return;

    const node = this.model.getNode(focusedId);
    if (!node) return;

    if (node.type === 'directory' && this.state.isExpanded(focusedId)) {
      this.state.setExpanded(focusedId, false);
    } else if (node.parentId) {
      // Move focus to parent
      this.state.setFocus(node.parentId);
      this.state.select(node.parentId);
      this.eventBus.emit(EVENTS.SCROLL_TO_NODE, node.parentId);
    }
  }

  private activateFocused(): void {
    const focusedId = this.state.getFocusedId();
    if (!focusedId) return;

    const node = this.model.getNode(focusedId);
    if (!node) return;

    if (node.type === 'directory') {
      this.state.toggleExpand(focusedId);
    } else {
      this.eventBus.emit(EVENTS.NODE_OPEN, focusedId);
    }
  }

  private selectFocused(): void {
    const focusedId = this.state.getFocusedId();
    if (focusedId) {
      this.state.select(focusedId);
    }
  }

  private focusFirst(): void {
    const flatList = this.getFlatList();
    if (flatList.length > 0) {
      this.state.setFocus(flatList[0].node.id);
      this.state.select(flatList[0].node.id);
      this.eventBus.emit(EVENTS.SCROLL_TO_NODE, flatList[0].node.id);
    }
  }

  private focusLast(): void {
    const flatList = this.getFlatList();
    if (flatList.length > 0) {
      const last = flatList[flatList.length - 1];
      this.state.setFocus(last.node.id);
      this.state.select(last.node.id);
      this.eventBus.emit(EVENTS.SCROLL_TO_NODE, last.node.id);
    }
  }

  private triggerRename(): void {
    const focusedId = this.state.getFocusedId();
    if (focusedId) {
      this.eventBus.emit(EVENTS.INLINE_EDIT_START, focusedId);
    }
  }

  private triggerDelete(): void {
    const focusedId = this.state.getFocusedId();
    if (!focusedId) return;
    const node = this.model.getNode(focusedId);
    if (!node) return;

    // Move focus before deleting
    const flatList = this.getFlatList();
    const idx = flatList.findIndex((r) => r.node.id === focusedId);
    let nextFocus: NodeId | null = null;
    if (idx > 0) {
      nextFocus = flatList[idx - 1].node.id;
    } else if (idx + 1 < flatList.length) {
      nextFocus = flatList[idx + 1].node.id;
    }

    this.model.removeNode(focusedId);

    if (nextFocus) {
      this.state.setFocus(nextFocus);
      this.state.select(nextFocus);
    }
  }
}
