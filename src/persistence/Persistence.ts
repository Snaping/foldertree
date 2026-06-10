// ============================================================
// Persistence — save/restore expanded state to localStorage
// ============================================================

import type { NodeId } from '../types';
import { PERSISTENCE_DEBOUNCE } from '../constants';

export class Persistence {
  private key: string;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(key: string) {
    this.key = `filetree:${key}:expanded`;
  }

  save(expandedIds: NodeId[]): void {
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = setTimeout(() => {
      try {
        localStorage.setItem(this.key, JSON.stringify(expandedIds));
      } catch {
        // localStorage may be full or unavailable
      }
      this.debounceTimer = null;
    }, PERSISTENCE_DEBOUNCE);
  }

  load(): NodeId[] | null {
    try {
      const raw = localStorage.getItem(this.key);
      if (raw) {
        return JSON.parse(raw) as NodeId[];
      }
    } catch {
      // corrupted data
    }
    return null;
  }

  clear(): void {
    try {
      localStorage.removeItem(this.key);
    } catch {
      // ignore
    }
  }

  destroy(): void {
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }
}
