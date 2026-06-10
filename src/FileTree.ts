// ============================================================
// FileTree — main component, assembles all modules
// ============================================================

import type {
  NodeId,
  TreeNodeData,
  TreeNode,
  FlatRow,
  FileTreeOptions,
  FileTreeEvents,
  MenuItemDef,
} from './types';
import { EventBus } from './events';
import { DEFAULTS, CSS, EVENTS } from './constants';
import { TreeModel } from './core/TreeModel';
import { TreeState } from './core/TreeState';
import { Flattener } from './core/Flattener';
import { VirtualScroll } from './virtual-scroll/VirtualScroll';
import { RowRenderer } from './virtual-scroll/RowRenderer';
import { DragDrop } from './features/DragDrop';
import { ContextMenu } from './features/ContextMenu';
import { KeyboardNav } from './features/KeyboardNav';
import { InlineEdit } from './features/InlineEdit';
import { IconRegistry } from './icons/IconRegistry';
import { Persistence } from './persistence/Persistence';

// Import styles
import './styles/tree.css';
import './styles/virtual-scroll.css';
import './styles/context-menu.css';
import './styles/drag-drop.css';
import './styles/icons.css';

export class FileTree {
  private eventBus: EventBus;
  private model: TreeModel;
  private state: TreeState;
  private flattener: Flattener;
  private virtualScroll: VirtualScroll;
  private rowRenderer: RowRenderer;
  private dragDrop: DragDrop | null = null;
  private contextMenu: ContextMenu;
  private keyboardNav: KeyboardNav;
  private inlineEdit: InlineEdit;
  private iconRegistry: IconRegistry;
  private persistence: Persistence | null = null;

  private container: HTMLElement;
  private rootEl: HTMLElement;
  private options: Required<
    Pick<FileTreeOptions, 'rowHeight' | 'indentWidth' | 'overscan' | 'treeId'>
  > &
    FileTreeOptions;
  private callbacks: FileTreeEvents;
  private mounted = false;

  constructor(options: FileTreeOptions & FileTreeEvents) {
    this.container = options.container;
    this.callbacks = options;
    this.options = {
      rowHeight: options.rowHeight ?? DEFAULTS.ROW_HEIGHT,
      indentWidth: options.indentWidth ?? DEFAULTS.INDENT_WIDTH,
      overscan: options.overscan ?? DEFAULTS.OVERSCAN,
      treeId: options.treeId ?? DEFAULTS.TREE_ID,
      ...options,
    };

    // Initialize modules
    this.eventBus = new EventBus();
    this.model = new TreeModel(this.eventBus);
    this.state = new TreeState(this.eventBus);
    this.flattener = new Flattener();
    this.iconRegistry = new IconRegistry();

    this.rowRenderer = new RowRenderer(
      this.iconRegistry,
      this.state,
      this.options.indentWidth,
      this.options.rowHeight,
    );

    this.virtualScroll = new VirtualScroll(
      this.rowRenderer,
      this.options.rowHeight,
      this.options.overscan,
    );

    this.contextMenu = new ContextMenu();
    this.keyboardNav = new KeyboardNav(
      this.model,
      this.state,
      this.flattener,
      this.eventBus,
      () => this.getFlatList(),
    );

    this.inlineEdit = new InlineEdit(this.eventBus, {
      onRename: (nodeId, oldName, newName) => this.handleRename(nodeId, oldName, newName),
      onCreate: (parentId, name, type) => this.handleCreate(parentId, name, type),
    });

    // Root element
    this.rootEl = document.createElement('div');
    this.rootEl.className = CSS.TREE_ROOT;

    // Persistence
    if (options.persistence !== false) {
      this.persistence = new Persistence(
        options.persistenceKey ?? this.options.treeId,
      );
    }

    // Wire up events
    this.setupEventListeners();

    // Setup context menu items
    this.setupContextMenu(options.contextMenuItems);

    // Mount
    this.mount();

    // Load initial data
    if (options.data) {
      this.setData(options.data);
    }
  }

  // ── Public API ─────────────────────────────────────────

  setData(data: TreeNodeData[]): void {
    this.model.build(data);

    // Restore persisted expanded state
    if (this.persistence) {
      const saved = this.persistence.load();
      if (saved) {
        // Only restore IDs that still exist
        const validIds = saved.filter((id) => this.model.getNode(id));
        this.state.restoreExpanded(validIds);
      }
    }

    this.refreshView();
  }

  addNode(parentId: NodeId | null, data: TreeNodeData): void {
    this.model.addNode(parentId, data);
    if (parentId) {
      this.state.setExpanded(parentId, true);
    }
    this.refreshView();
    this.callbacks.onCreate?.(parentId, data.name, data.type);
  }

  removeNode(id: NodeId): void {
    const node = this.model.getNode(id);
    if (!node) return;
    this.callbacks.onDelete?.(id, node);
    this.model.removeNode(id);
    this.refreshView();
  }

  renameNode(id: NodeId, newName: string): void {
    const node = this.model.getNode(id);
    if (!node) return;
    const oldName = node.name;
    this.model.renameNode(id, newName);
    this.refreshView();
    this.callbacks.onRename?.(id, oldName, newName);
  }

  moveNode(id: NodeId, newParentId: NodeId): void {
    this.model.moveNode(id, newParentId);
    this.refreshView();
  }

  expandNode(id: NodeId): void {
    this.handleExpand(id, true);
  }

  collapseNode(id: NodeId): void {
    this.state.setExpanded(id, false);
    this.refreshView();
  }

  expandAll(): void {
    const dirIds: NodeId[] = [];
    this.model.getNodeMap().forEach((node) => {
      if (node.type === 'directory') dirIds.push(node.id);
    });
    this.state.expandAll(dirIds);
    this.refreshView();
  }

  collapseAll(): void {
    this.state.collapseAll();
    this.refreshView();
  }

  selectNode(id: NodeId): void {
    this.state.select(id);
    this.state.setFocus(id);
    this.refreshView();
  }

  scrollToNode(id: NodeId): void {
    // Expand all ancestors first
    const path = this.model.getPath(id);
    for (let i = 0; i < path.length - 1; i++) {
      this.state.setExpanded(path[i].id, true);
    }
    this.refreshView();

    requestAnimationFrame(() => {
      this.virtualScroll.scrollToNode(id);
    });
  }

  getSelectedNodes(): TreeNode[] {
    const nodes: TreeNode[] = [];
    this.state.getSelectedIds().forEach((id) => {
      const node = this.model.getNode(id);
      if (node) nodes.push(node);
    });
    return nodes;
  }

  getFocusedNode(): TreeNode | null {
    const id = this.state.getFocusedId();
    return id ? this.model.getNode(id) ?? null : null;
  }

  registerIcon(name: string, svg: string): void {
    this.iconRegistry.register(name, svg);
  }

  mapExtension(ext: string, iconName: string): void {
    this.iconRegistry.mapExtension(ext, iconName);
  }

  destroy(): void {
    this.virtualScroll.destroy();
    this.dragDrop?.destroy();
    this.contextMenu.destroy();
    this.keyboardNav.destroy();
    this.inlineEdit.destroy();
    this.persistence?.destroy();
    this.eventBus.destroy();
    this.rootEl.remove();
    this.mounted = false;
  }

  // ── Private ────────────────────────────────────────────

  private mount(): void {
    if (this.mounted) return;

    this.container.appendChild(this.rootEl);
    this.virtualScroll.mount(this.rootEl);

    const scrollContainer = this.virtualScroll.getScrollContainer();

    // Setup drag & drop
    if (this.options.draggable !== false) {
      this.dragDrop = new DragDrop(
        this.model,
        this.state,
        this.eventBus,
        this.options.treeId,
        {
          onDrop: (payload) => {
            this.refreshView();
            this.callbacks.onDrop?.(payload);
          },
          onExternalDrop: (payload, targetId, position) => {
            this.callbacks.onExternalDrop?.(payload, targetId, position);
          },
        },
      );
      this.dragDrop.enable(scrollContainer);
    }

    // Setup keyboard navigation
    this.keyboardNav.enable(scrollContainer);

    // Setup click handlers on virtual scroll
    this.virtualScroll.onRowClick = (nodeId, e) => this.handleRowClick(nodeId, e);
    this.virtualScroll.onRowDblClick = (nodeId) => this.handleRowDblClick(nodeId);
    this.virtualScroll.onRowContextMenu = (nodeId, e) => this.handleContextMenuOpen(nodeId, e);

    this.mounted = true;
  }

  private setupEventListeners(): void {
    // State changes -> refresh view
    this.eventBus.on(EVENTS.STATE_EXPAND_CHANGE, () => {
      this.refreshView();
      this.persistState();
    });

    this.eventBus.on(EVENTS.STATE_SELECT_CHANGE, () => {
      this.refreshView();
    });

    this.eventBus.on(EVENTS.STATE_FOCUS_CHANGE, () => {
      this.refreshView();
    });

    // Model changes -> refresh view
    this.eventBus.on(EVENTS.MODEL_CHANGE, () => {
      this.flattener.invalidate();
    });

    // Scroll to node
    this.eventBus.on(EVENTS.SCROLL_TO_NODE, (nodeId: NodeId) => {
      requestAnimationFrame(() => {
        this.virtualScroll.scrollToNode(nodeId);
      });
    });

    // Node open (file double-click or Enter)
    this.eventBus.on(EVENTS.NODE_OPEN, (nodeId: NodeId) => {
      const node = this.model.getNode(nodeId);
      if (node) {
        this.callbacks.onOpen?.(nodeId, node);
      }
    });

    // Inline edit: create placeholder
    this.eventBus.on('edit:createPlaceholder', (parentId: NodeId | null, type: 'file' | 'directory') => {
      const placeholderId = `__placeholder_${Date.now()}`;
      this.model.addNode(parentId, {
        id: placeholderId,
        name: '',
        type,
      });
      if (parentId) {
        this.state.setExpanded(parentId, true);
      }
      this.refreshView();

      requestAnimationFrame(() => {
        this.inlineEdit.startEditOnPlaceholder(placeholderId);
      });
    });

    // Inline edit: remove placeholder
    this.eventBus.on('edit:removePlaceholder', (nodeId: NodeId) => {
      this.model.removeNode(nodeId);
      this.refreshView();
    });
  }

  private setupContextMenu(customItems?: MenuItemDef[]): void {
    const defaultItems: MenuItemDef[] = [
      {
        id: 'newFile',
        label: 'New File',
        icon: this.iconRegistry.getMenuIcon('newFile'),
        action: (targetId) => {
          const node = this.model.getNode(targetId);
          const parentId = node?.type === 'directory' ? targetId : node?.parentId ?? null;
          this.inlineEdit.startCreate(parentId, 'file');
        },
      },
      {
        id: 'newFolder',
        label: 'New Folder',
        icon: this.iconRegistry.getMenuIcon('newFolder'),
        action: (targetId) => {
          const node = this.model.getNode(targetId);
          const parentId = node?.type === 'directory' ? targetId : node?.parentId ?? null;
          this.inlineEdit.startCreate(parentId, 'directory');
        },
      },
      {
        id: 'sep1',
        label: '',
        separator: true,
        action: () => {},
      },
      {
        id: 'rename',
        label: 'Rename',
        icon: this.iconRegistry.getMenuIcon('rename'),
        shortcut: 'F2',
        action: (targetId) => {
          this.eventBus.emit(EVENTS.INLINE_EDIT_START, targetId);
        },
      },
      {
        id: 'delete',
        label: 'Delete',
        icon: this.iconRegistry.getMenuIcon('delete'),
        shortcut: 'Del',
        action: (targetId) => {
          this.removeNode(targetId);
        },
      },
    ];

    this.contextMenu.setItems(customItems ?? defaultItems);
  }

  private handleRowClick(nodeId: NodeId, e: MouseEvent): void {
    // Don't handle if inline editing
    if (this.inlineEdit.isEditing()) return;

    const node = this.model.getNode(nodeId);
    if (!node) return;

    // Check if click was on the twistie
    const target = e.target as HTMLElement;
    const isTwistie = target.closest(`.${CSS.TWISTIE}`) !== null;

    if (isTwistie && node.type === 'directory') {
      this.handleExpand(nodeId, !this.state.isExpanded(nodeId));
    } else {
      this.state.select(nodeId, e.ctrlKey || e.metaKey);
      this.state.setFocus(nodeId);

      if (node.type === 'directory' && !isTwistie) {
        this.handleExpand(nodeId, !this.state.isExpanded(nodeId));
      }
    }

    this.callbacks.onSelect?.(nodeId, node);
  }

  private handleRowDblClick(nodeId: NodeId): void {
    const node = this.model.getNode(nodeId);
    if (!node) return;

    if (node.type === 'file') {
      this.eventBus.emit(EVENTS.NODE_OPEN, nodeId);
    }
  }

  private handleContextMenuOpen(nodeId: NodeId, e: MouseEvent): void {
    this.state.select(nodeId);
    this.state.setFocus(nodeId);
    this.refreshView();
    this.contextMenu.show(e.clientX, e.clientY, nodeId);
  }

  private async handleExpand(nodeId: NodeId, expand: boolean): Promise<void> {
    if (!expand) {
      this.state.setExpanded(nodeId, false);
      this.callbacks.onExpand?.(nodeId, false);
      return;
    }

    const node = this.model.getNode(nodeId);
    if (!node) return;

    // Check if lazy loading is needed
    if (
      node.hasChildren &&
      node.childrenIds.length === 0 &&
      this.options.loadChildren
    ) {
      this.model.setLoading(nodeId, true);
      this.state.setExpanded(nodeId, true);
      this.refreshView();

      try {
        const children = await this.options.loadChildren(nodeId);
        this.model.setChildren(nodeId, children);
      } catch (err) {
        console.error(`[FileTree] Failed to load children for ${nodeId}:`, err);
        this.model.setLoading(nodeId, false);
        this.state.setExpanded(nodeId, false);
      }

      this.refreshView();
    } else {
      this.state.setExpanded(nodeId, true);
    }

    this.callbacks.onExpand?.(nodeId, true);
  }

  private handleRename(nodeId: NodeId, oldName: string, newName: string): void {
    this.model.renameNode(nodeId, newName);
    this.refreshView();
    this.callbacks.onRename?.(nodeId, oldName, newName);
  }

  private handleCreate(
    parentId: NodeId | null,
    name: string,
    type: 'file' | 'directory',
  ): void {
    const id = `node_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    this.model.addNode(parentId, { id, name, type });
    if (parentId) {
      this.state.setExpanded(parentId, true);
    }
    this.state.select(id);
    this.state.setFocus(id);
    this.refreshView();
    this.callbacks.onCreate?.(parentId, name, type);
  }

  private getFlatList(): FlatRow[] {
    return this.flattener.flatten(
      this.model.getRootIds(),
      this.model.getNodeMap(),
      this.state.getExpandedIds(),
    );
  }

  private refreshView(): void {
    if (!this.mounted) return;
    this.flattener.invalidate();
    const flatList = this.getFlatList();
    this.virtualScroll.setData(flatList);
  }

  private persistState(): void {
    if (this.persistence) {
      this.persistence.save(this.state.getExpandedSnapshot());
    }
  }
}
