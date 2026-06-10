// ============================================================
// InlineEdit — inline renaming and new file/folder creation
// ============================================================

import type { NodeId } from '../types';
import { EventBus } from '../events';
import { CSS, EVENTS } from '../constants';

export interface InlineEditCallbacks {
  onRename: (nodeId: NodeId, oldName: string, newName: string) => void;
  onCreate: (parentId: NodeId | null, name: string, type: 'file' | 'directory') => void;
}

export class InlineEdit {
  private currentInput: HTMLInputElement | null = null;
  private currentNodeId: NodeId | null = null;
  private isCreating = false;
  private createType: 'file' | 'directory' = 'file';
  private createParentId: NodeId | null = null;

  constructor(
    private eventBus: EventBus,
    private callbacks: InlineEditCallbacks,
  ) {
    this.eventBus.on(EVENTS.INLINE_EDIT_START, (nodeId: NodeId) => {
      this.startRename(nodeId);
    });
  }

  startRename(nodeId: NodeId): void {
    this.cancelEdit();

    const rowEl = document.querySelector(`[data-node-id="${nodeId}"]`) as HTMLElement;
    if (!rowEl) return;

    const labelEl = rowEl.querySelector(`.${CSS.LABEL}`) as HTMLElement;
    if (!labelEl) return;

    this.currentNodeId = nodeId;
    this.isCreating = false;

    const currentName = labelEl.textContent || '';
    const input = this.createInput(currentName);

    labelEl.style.display = 'none';
    labelEl.parentElement!.insertBefore(input, labelEl.nextSibling);

    this.currentInput = input;

    // Select filename without extension
    const dotIndex = currentName.lastIndexOf('.');
    if (dotIndex > 0) {
      input.setSelectionRange(0, dotIndex);
    } else {
      input.select();
    }

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.commitEdit(nodeId, currentName, input.value.trim());
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.cancelEdit();
      }
      e.stopPropagation(); // Prevent keyboard nav
    });

    input.addEventListener('blur', () => {
      // Small delay to allow click on cancel to work
      setTimeout(() => {
        if (this.currentInput === input) {
          this.commitEdit(nodeId, currentName, input.value.trim());
        }
      }, 100);
    });
  }

  startCreate(parentId: NodeId | null, type: 'file' | 'directory'): void {
    this.cancelEdit();
    this.isCreating = true;
    this.createType = type;
    this.createParentId = parentId;

    // We need to emit a special event so FileTree can create a temporary placeholder row
    // and then start inline editing on it
    this.eventBus.emit('edit:createPlaceholder', parentId, type);
  }

  /** Called by FileTree after creating a placeholder node */
  startEditOnPlaceholder(nodeId: NodeId): void {
    this.currentNodeId = nodeId;

    // Wait for DOM update
    requestAnimationFrame(() => {
      const rowEl = document.querySelector(`[data-node-id="${nodeId}"]`) as HTMLElement;
      if (!rowEl) return;

      const labelEl = rowEl.querySelector(`.${CSS.LABEL}`) as HTMLElement;
      if (!labelEl) return;

      const input = this.createInput('');
      labelEl.style.display = 'none';
      labelEl.parentElement!.insertBefore(input, labelEl.nextSibling);
      this.currentInput = input;
      input.select();

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const name = input.value.trim();
          if (name) {
            this.callbacks.onCreate(this.createParentId, name, this.createType);
          }
          // Remove placeholder
          this.eventBus.emit('edit:removePlaceholder', nodeId);
          this.cleanup();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          this.eventBus.emit('edit:removePlaceholder', nodeId);
          this.cleanup();
        }
        e.stopPropagation();
      });

      input.addEventListener('blur', () => {
        setTimeout(() => {
          if (this.currentInput === input) {
            const name = input.value.trim();
            if (name) {
              this.callbacks.onCreate(this.createParentId, name, this.createType);
            }
            this.eventBus.emit('edit:removePlaceholder', nodeId);
            this.cleanup();
          }
        }, 100);
      });
    });
  }

  cancelEdit(): void {
    if (this.currentInput) {
      if (this.isCreating && this.currentNodeId) {
        this.eventBus.emit('edit:removePlaceholder', this.currentNodeId);
      }
      this.cleanup();
    }
  }

  isEditing(): boolean {
    return this.currentInput !== null;
  }

  destroy(): void {
    this.cancelEdit();
  }

  private commitEdit(nodeId: NodeId, oldName: string, newName: string): void {
    if (newName && newName !== oldName) {
      this.callbacks.onRename(nodeId, oldName, newName);
    }
    this.cleanup();
  }

  private cleanup(): void {
    if (this.currentInput) {
      const parent = this.currentInput.parentElement;
      this.currentInput.remove();

      // Restore label visibility
      if (parent) {
        const labelEl = parent.querySelector(`.${CSS.LABEL}`) as HTMLElement;
        if (labelEl) {
          labelEl.style.display = '';
        }
      }

      this.currentInput = null;
      this.currentNodeId = null;
      this.isCreating = false;
    }
  }

  private createInput(value: string): HTMLInputElement {
    const input = document.createElement('input');
    input.type = 'text';
    input.className = CSS.INLINE_INPUT;
    input.value = value;
    requestAnimationFrame(() => input.focus());
    return input;
  }
}
