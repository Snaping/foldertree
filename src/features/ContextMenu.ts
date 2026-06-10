// ============================================================
// ContextMenu — right-click context menu
// ============================================================

import type { NodeId, MenuItemDef } from '../types';
import { CSS } from '../constants';

export class ContextMenu {
  private menuEl: HTMLElement | null = null;
  private targetNodeId: NodeId | null = null;
  private items: MenuItemDef[] = [];
  private boundHide = this.hide.bind(this);
  private boundOnKeyDown = this.onKeyDown.bind(this);

  setItems(items: MenuItemDef[]): void {
    this.items = items;
  }

  show(x: number, y: number, targetNodeId: NodeId): void {
    this.hide(); // Close any existing menu
    this.targetNodeId = targetNodeId;

    const menu = document.createElement('div');
    menu.className = CSS.CONTEXT_MENU;

    for (const item of this.items) {
      if (item.separator) {
        const sep = document.createElement('div');
        sep.className = CSS.CONTEXT_MENU_SEPARATOR;
        menu.appendChild(sep);
        continue;
      }

      const menuItem = document.createElement('div');
      menuItem.className = CSS.CONTEXT_MENU_ITEM;
      if (item.disabled) {
        menuItem.setAttribute('data-disabled', 'true');
      }

      // Icon
      if (item.icon) {
        const iconEl = document.createElement('span');
        iconEl.className = CSS.CONTEXT_MENU_ICON;
        iconEl.innerHTML = item.icon;
        menuItem.appendChild(iconEl);
      }

      // Label
      const labelEl = document.createElement('span');
      labelEl.className = CSS.CONTEXT_MENU_LABEL;
      labelEl.textContent = item.label;
      menuItem.appendChild(labelEl);

      // Shortcut
      if (item.shortcut) {
        const shortcutEl = document.createElement('span');
        shortcutEl.className = CSS.CONTEXT_MENU_SHORTCUT;
        shortcutEl.textContent = item.shortcut;
        menuItem.appendChild(shortcutEl);
      }

      if (!item.disabled) {
        menuItem.addEventListener('click', (e) => {
          e.stopPropagation();
          this.hide();
          item.action(this.targetNodeId!);
        });
      }

      menu.appendChild(menuItem);
    }

    document.body.appendChild(menu);
    this.menuEl = menu;

    // Adjust position to stay within viewport
    requestAnimationFrame(() => {
      if (!this.menuEl) return;
      const rect = this.menuEl.getBoundingClientRect();
      const adjusted = this.adjustPosition(x, y, rect);
      this.menuEl.style.left = `${adjusted.x}px`;
      this.menuEl.style.top = `${adjusted.y}px`;
    });

    menu.style.left = `${x}px`;
    menu.style.top = `${y}px`;

    // Close on outside click, scroll, or escape
    setTimeout(() => {
      document.addEventListener('click', this.boundHide);
      document.addEventListener('contextmenu', this.boundHide);
      document.addEventListener('keydown', this.boundOnKeyDown);
      window.addEventListener('scroll', this.boundHide, true);
      window.addEventListener('blur', this.boundHide);
    }, 0);
  }

  hide(): void {
    if (this.menuEl) {
      this.menuEl.remove();
      this.menuEl = null;
    }
    this.targetNodeId = null;
    document.removeEventListener('click', this.boundHide);
    document.removeEventListener('contextmenu', this.boundHide);
    document.removeEventListener('keydown', this.boundOnKeyDown);
    window.removeEventListener('scroll', this.boundHide, true);
    window.removeEventListener('blur', this.boundHide);
  }

  isVisible(): boolean {
    return this.menuEl !== null;
  }

  destroy(): void {
    this.hide();
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (e.key === 'Escape') {
      this.hide();
    }
  }

  private adjustPosition(
    x: number,
    y: number,
    rect: DOMRect,
  ): { x: number; y: number } {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let adjustedX = x;
    let adjustedY = y;

    if (x + rect.width > vw) {
      adjustedX = vw - rect.width - 4;
    }
    if (y + rect.height > vh) {
      adjustedY = vh - rect.height - 4;
    }
    if (adjustedX < 0) adjustedX = 4;
    if (adjustedY < 0) adjustedY = 4;

    return { x: adjustedX, y: adjustedY };
  }
}
