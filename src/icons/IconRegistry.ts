// ============================================================
// IconRegistry — manages file/folder icon lookup
// ============================================================

import type { TreeNode } from '../types';
import { ICONS } from './icons';
import { FILE_ICON_MAP, FILENAME_ICON_MAP } from './file-icon-map';

export class IconRegistry {
  private icons = new Map<string, string>();
  private extensionMap = new Map<string, string>();
  private filenameMap = new Map<string, string>();

  constructor() {
    // Register built-in icons
    for (const [name, svg] of Object.entries(ICONS)) {
      this.icons.set(name, svg);
    }
    // Register built-in extension mappings
    for (const [ext, iconName] of Object.entries(FILE_ICON_MAP)) {
      this.extensionMap.set(ext, iconName);
    }
    // Register filename mappings
    for (const [name, iconName] of Object.entries(FILENAME_ICON_MAP)) {
      this.filenameMap.set(name.toLowerCase(), iconName);
    }
  }

  register(name: string, svgContent: string): void {
    this.icons.set(name, svgContent);
  }

  mapExtension(ext: string, iconName: string): void {
    this.extensionMap.set(ext.toLowerCase(), iconName);
  }

  getIcon(node: TreeNode, expanded = false): string {
    if (node.type === 'directory') {
      return expanded ? this.getIconSvg('folderOpen') : this.getIconSvg('folder');
    }

    // Check filename mapping first (higher priority)
    const filenameIcon = this.filenameMap.get(node.name.toLowerCase());
    if (filenameIcon) {
      return this.getIconSvg(filenameIcon);
    }

    // Check extension mapping
    if (node.extension) {
      const extIcon = this.extensionMap.get(node.extension);
      if (extIcon) {
        return this.getIconSvg(extIcon);
      }
    }

    // Default file icon
    return this.getIconSvg('file');
  }

  getChevron(): string {
    return this.getIconSvg('chevron');
  }

  getLoading(): string {
    return this.getIconSvg('loading');
  }

  getMenuIcon(name: string): string {
    return this.getIconSvg(name);
  }

  private getIconSvg(name: string): string {
    return this.icons.get(name) ?? this.icons.get('file')!;
  }
}
