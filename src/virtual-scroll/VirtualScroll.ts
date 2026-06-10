// ============================================================
// VirtualScroll — renders only visible rows using transform-
// based positioning. Supports 100k+ nodes with smooth scroll.
// ============================================================

import type { FlatRow, NodeId } from '../types';
import { RowRenderer } from './RowRenderer';
import { CSS } from '../constants';

export class VirtualScroll {
  private scrollContainer!: HTMLElement;
  private spacer!: HTMLElement;
  private viewport!: HTMLElement;

  private flatList: FlatRow[] = [];
  private renderedStart = -1;
  private renderedEnd = -1;
  private rafId = 0;
  private rowHeight: number;
  private overscan: number;
  private rowRenderer: RowRenderer;

  /** Callback for row click events (delegated) */
  onRowClick: ((nodeId: NodeId, e: MouseEvent) => void) | null = null;
  /** Callback for row double-click events */
  onRowDblClick: ((nodeId: NodeId, e: MouseEvent) => void) | null = null;
  /** Callback for row context menu events */
  onRowContextMenu: ((nodeId: NodeId, e: MouseEvent) => void) | null = null;

  constructor(rowRenderer: RowRenderer, rowHeight: number, overscan: number) {
    this.rowRenderer = rowRenderer;
    this.rowHeight = rowHeight;
    this.overscan = overscan;
  }

  mount(container: HTMLElement): void {
    this.scrollContainer = document.createElement('div');
    this.scrollContainer.className = CSS.SCROLL_CONTAINER;
    this.scrollContainer.setAttribute('role', 'tree');
    this.scrollContainer.tabIndex = 0;

    this.spacer = document.createElement('div');
    this.spacer.className = CSS.SPACER;

    this.viewport = document.createElement('div');
    this.viewport.className = CSS.VIEWPORT;

    this.spacer.appendChild(this.viewport);
    this.scrollContainer.appendChild(this.spacer);
    container.appendChild(this.scrollContainer);

    this.scrollContainer.addEventListener('scroll', this.onScroll, { passive: true });

    // Delegated click events
    this.scrollContainer.addEventListener('click', this.handleClick);
    this.scrollContainer.addEventListener('dblclick', this.handleDblClick);
    this.scrollContainer.addEventListener('contextmenu', this.handleContextMenu);
  }

  getScrollContainer(): HTMLElement {
    return this.scrollContainer;
  }

  setData(flatList: FlatRow[]): void {
    this.flatList = flatList;
    this.spacer.style.height = `${flatList.length * this.rowHeight}px`;
    // Force re-render
    this.renderedStart = -1;
    this.renderedEnd = -1;
    this.renderVisible();
  }

  refresh(): void {
    this.renderedStart = -1;
    this.renderedEnd = -1;
    this.renderVisible();
  }

  scrollToIndex(index: number): void {
    if (index < 0 || index >= this.flatList.length) return;

    const scrollTop = this.scrollContainer.scrollTop;
    const containerHeight = this.scrollContainer.clientHeight;
    const itemTop = index * this.rowHeight;
    const itemBottom = itemTop + this.rowHeight;

    if (itemTop < scrollTop) {
      this.scrollContainer.scrollTop = itemTop;
    } else if (itemBottom > scrollTop + containerHeight) {
      this.scrollContainer.scrollTop = itemBottom - containerHeight;
    }
  }

  scrollToNode(nodeId: NodeId): void {
    const index = this.flatList.findIndex((row) => row.node.id === nodeId);
    if (index >= 0) {
      this.scrollToIndex(index);
    }
  }

  getVisibleRange(): { start: number; end: number } {
    return this.calculateRange();
  }

  destroy(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
    this.scrollContainer.removeEventListener('scroll', this.onScroll);
    this.scrollContainer.removeEventListener('click', this.handleClick);
    this.scrollContainer.removeEventListener('dblclick', this.handleDblClick);
    this.scrollContainer.removeEventListener('contextmenu', this.handleContextMenu);
    this.scrollContainer.remove();
  }

  // ── Internal ───────────────────────────────────────────

  private onScroll = (): void => {
    if (this.rafId) return;
    this.rafId = requestAnimationFrame(() => {
      this.rafId = 0;
      this.renderVisible();
    });
  };

  private calculateRange(): { start: number; end: number } {
    const scrollTop = this.scrollContainer.scrollTop;
    const containerHeight = this.scrollContainer.clientHeight;

    const start = Math.max(0, Math.floor(scrollTop / this.rowHeight) - this.overscan);
    const visibleCount = Math.ceil(containerHeight / this.rowHeight);
    const end = Math.min(this.flatList.length, start + visibleCount + 2 * this.overscan);

    return { start, end };
  }

  private renderVisible(): void {
    const { start, end } = this.calculateRange();

    if (start === this.renderedStart && end === this.renderedEnd) return;

    this.renderedStart = start;
    this.renderedEnd = end;

    // Clear and re-render
    this.viewport.innerHTML = '';
    const fragment = document.createDocumentFragment();

    for (let i = start; i < end; i++) {
      const row = this.flatList[i];
      if (!row) continue;
      fragment.appendChild(this.rowRenderer.render(row));
    }

    this.viewport.appendChild(fragment);
    this.viewport.style.transform = `translateY(${start * this.rowHeight}px)`;
  }

  // ── Delegated event handlers ───────────────────────────

  private getNodeIdFromEvent(e: Event): NodeId | null {
    const row = (e.target as HTMLElement).closest(`.${CSS.ROW}`) as HTMLElement | null;
    return row?.getAttribute('data-node-id') ?? null;
  }

  private handleClick = (e: MouseEvent): void => {
    const nodeId = this.getNodeIdFromEvent(e);
    if (nodeId && this.onRowClick) {
      this.onRowClick(nodeId, e);
    }
  };

  private handleDblClick = (e: MouseEvent): void => {
    const nodeId = this.getNodeIdFromEvent(e);
    if (nodeId && this.onRowDblClick) {
      this.onRowDblClick(nodeId, e);
    }
  };

  private handleContextMenu = (e: MouseEvent): void => {
    const nodeId = this.getNodeIdFromEvent(e);
    if (nodeId && this.onRowContextMenu) {
      e.preventDefault();
      this.onRowContextMenu(nodeId, e);
    }
  };
}
