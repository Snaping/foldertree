// ============================================================
// Constants
// ============================================================

export const DEFAULTS = {
  ROW_HEIGHT: 22,
  INDENT_WIDTH: 16,
  OVERSCAN: 5,
  TREE_ID: 'filetree-default',
} as const;

export const CSS = {
  TREE_ROOT: 'ft-root',
  SCROLL_CONTAINER: 'ft-scroll-container',
  SPACER: 'ft-spacer',
  VIEWPORT: 'ft-viewport',
  ROW: 'ft-row',
  ROW_SELECTED: 'ft-row--selected',
  ROW_FOCUSED: 'ft-row--focused',
  ROW_DROP_BEFORE: 'ft-row--drop-before',
  ROW_DROP_INSIDE: 'ft-row--drop-inside',
  ROW_DROP_AFTER: 'ft-row--drop-after',
  ROW_DRAGGING: 'ft-row--dragging',
  INDENT: 'ft-indent',
  TWISTIE: 'ft-twistie',
  TWISTIE_EXPANDED: 'ft-twistie--expanded',
  TWISTIE_LOADING: 'ft-twistie--loading',
  TWISTIE_HIDDEN: 'ft-twistie--hidden',
  ICON: 'ft-icon',
  LABEL: 'ft-label',
  INLINE_INPUT: 'ft-inline-input',
  CONTEXT_MENU: 'ft-context-menu',
  CONTEXT_MENU_ITEM: 'ft-context-menu__item',
  CONTEXT_MENU_SEPARATOR: 'ft-context-menu__separator',
  CONTEXT_MENU_SHORTCUT: 'ft-context-menu__shortcut',
  CONTEXT_MENU_ICON: 'ft-context-menu__icon',
  CONTEXT_MENU_LABEL: 'ft-context-menu__label',
} as const;

export const EVENTS = {
  STATE_EXPAND_CHANGE: 'state:expand',
  STATE_SELECT_CHANGE: 'state:select',
  STATE_FOCUS_CHANGE: 'state:focus',
  MODEL_CHANGE: 'model:change',
  SCROLL_TO_NODE: 'scroll:toNode',
  INLINE_EDIT_START: 'edit:start',
  INLINE_EDIT_COMMIT: 'edit:commit',
  INLINE_EDIT_CANCEL: 'edit:cancel',
  NODE_OPEN: 'node:open',
} as const;

export const DRAG_MIME = 'application/x-filetree-drag';

export const DROP_EDGE_RATIO = 0.25;
export const AUTO_SCROLL_EDGE = 40;
export const AUTO_SCROLL_SPEED = 8;
export const PERSISTENCE_DEBOUNCE = 300;
