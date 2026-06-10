// ============================================================
// RowRenderer — builds the DOM for a single tree row
// ============================================================

import type { FlatRow } from '../types';
import { TreeState } from '../core/TreeState';
import { IconRegistry } from '../icons/IconRegistry';
import { CSS } from '../constants';

export class RowRenderer {
  constructor(
    private iconRegistry: IconRegistry,
    private state: TreeState,
    private indentWidth: number,
    private rowHeight: number,
  ) {}

  render(row: FlatRow): HTMLElement {
    const { node } = row;
    const isExpanded = this.state.isExpanded(node.id);
    const isSelected = this.state.isSelected(node.id);
    const isFocused = this.state.getFocusedId() === node.id;

    const el = document.createElement('div');
    el.className = CSS.ROW;
    if (isSelected) el.classList.add(CSS.ROW_SELECTED);
    if (isFocused) el.classList.add(CSS.ROW_FOCUSED);
    el.style.height = `${this.rowHeight}px`;
    el.setAttribute('data-node-id', node.id);
    el.setAttribute('role', 'treeitem');
    el.setAttribute('aria-level', String(node.depth + 1));
    el.setAttribute('aria-selected', String(isSelected));
    if (node.type === 'directory') {
      el.setAttribute('aria-expanded', String(isExpanded));
    }
    el.draggable = true;

    // Indent
    const indent = document.createElement('span');
    indent.className = CSS.INDENT;
    indent.style.width = `${node.depth * this.indentWidth}px`;
    indent.style.flexShrink = '0';
    el.appendChild(indent);

    // Twistie (expand/collapse arrow)
    const twistie = document.createElement('span');
    if (node.type === 'directory') {
      if (node.isLoading) {
        twistie.className = `${CSS.TWISTIE} ${CSS.TWISTIE_LOADING}`;
        twistie.innerHTML = this.iconRegistry.getLoading();
      } else {
        twistie.className = CSS.TWISTIE;
        if (isExpanded) {
          twistie.classList.add(CSS.TWISTIE_EXPANDED);
        }
        twistie.innerHTML = this.iconRegistry.getChevron();
      }
    } else {
      twistie.className = `${CSS.TWISTIE} ${CSS.TWISTIE_HIDDEN}`;
    }
    el.appendChild(twistie);

    // File/folder icon
    const icon = document.createElement('span');
    icon.className = CSS.ICON;
    icon.innerHTML = this.iconRegistry.getIcon(node, isExpanded);
    el.appendChild(icon);

    // Label
    const label = document.createElement('span');
    label.className = CSS.LABEL;
    label.textContent = node.name;
    el.appendChild(label);

    return el;
  }

  updateClasses(el: HTMLElement, row: FlatRow): void {
    const { node } = row;
    const isSelected = this.state.isSelected(node.id);
    const isFocused = this.state.getFocusedId() === node.id;

    el.classList.toggle(CSS.ROW_SELECTED, isSelected);
    el.classList.toggle(CSS.ROW_FOCUSED, isFocused);
    el.setAttribute('aria-selected', String(isSelected));
  }
}
