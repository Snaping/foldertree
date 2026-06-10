// ============================================================
// Demo — interactive showcase of FileTree component
// ============================================================

import { FileTree } from '../src/index';
import { generateSampleTree, generateTargetTree, generateLargeTree } from './mock-data';
import './demo.css';

// ── Create layout ────────────────────────────────────

const app = document.getElementById('app')!;
app.innerHTML = `
  <div class="demo">
    <header class="demo-header">
      <h1>FileTree Component Demo</h1>
      <p class="demo-subtitle">VS Code style file tree with virtual scrolling, drag &amp; drop, and context menu</p>
    </header>

    <div class="demo-toolbar">
      <button id="btn-expand-all" class="demo-btn">Expand All</button>
      <button id="btn-collapse-all" class="demo-btn">Collapse All</button>
      <span class="demo-divider"></span>
      <button id="btn-load-100k" class="demo-btn demo-btn--accent">Load 100K Nodes</button>
      <button id="btn-load-10k" class="demo-btn">Load 10K Nodes</button>
      <button id="btn-reset" class="demo-btn">Reset</button>
      <span class="demo-divider"></span>
      <span id="node-count" class="demo-info">Nodes: 0</span>
      <span id="render-time" class="demo-info"></span>
    </div>

    <div class="demo-panels">
      <div class="demo-panel">
        <div class="demo-panel-header">
          <span class="demo-panel-title">Project Files</span>
          <span class="demo-panel-hint">Right-click for context menu</span>
        </div>
        <div id="tree1" class="demo-tree"></div>
      </div>
      <div class="demo-panel">
        <div class="demo-panel-header">
          <span class="demo-panel-title">Target (Drop Here)</span>
          <span class="demo-panel-hint">Drag files from left tree</span>
        </div>
        <div id="tree2" class="demo-tree"></div>
      </div>
    </div>

    <div class="demo-log-panel">
      <div class="demo-panel-header">
        <span class="demo-panel-title">Event Log</span>
        <button id="btn-clear-log" class="demo-btn demo-btn--small">Clear</button>
      </div>
      <div id="event-log" class="demo-log"></div>
    </div>

    <footer class="demo-footer">
      <div class="demo-shortcuts">
        <strong>Keyboard:</strong>
        <span><kbd>&uarr;</kbd><kbd>&darr;</kbd> Navigate</span>
        <span><kbd>&larr;</kbd><kbd>&rarr;</kbd> Collapse/Expand</span>
        <span><kbd>Enter</kbd> Open/Toggle</span>
        <span><kbd>F2</kbd> Rename</span>
        <span><kbd>Del</kbd> Delete</span>
        <span><kbd>Home</kbd><kbd>End</kbd> Jump</span>
      </div>
    </footer>
  </div>
`;

// ── Event log ────────────────────────────────────────

const logEl = document.getElementById('event-log')!;
const nodeCountEl = document.getElementById('node-count')!;
const renderTimeEl = document.getElementById('render-time')!;

function log(msg: string): void {
  const time = new Date().toLocaleTimeString();
  const entry = document.createElement('div');
  entry.className = 'demo-log-entry';
  entry.innerHTML = `<span class="demo-log-time">${time}</span> ${msg}`;
  logEl.prepend(entry);

  // Keep max 100 entries
  while (logEl.children.length > 100) {
    logEl.lastChild?.remove();
  }
}

document.getElementById('btn-clear-log')!.addEventListener('click', () => {
  logEl.innerHTML = '';
});

// ── Create trees ─────────────────────────────────────

const tree1 = new FileTree({
  container: document.getElementById('tree1')!,
  treeId: 'project',
  data: generateSampleTree(),
  persistence: true,
  onSelect: (_nodeId, node) => {
    log(`<strong>Select:</strong> ${node.name} <em>(${node.type})</em>`);
  },
  onExpand: (nodeId, expanded) => {
    const node = tree1.getFocusedNode();
    log(`<strong>${expanded ? 'Expand' : 'Collapse'}:</strong> ${node?.name ?? nodeId}`);
  },
  onRename: (_nodeId, oldName, newName) => {
    log(`<strong>Rename:</strong> ${oldName} &rarr; ${newName}`);
  },
  onDelete: (_nodeId, node) => {
    log(`<strong>Delete:</strong> ${node.name}`);
  },
  onCreate: (parentId, name, type) => {
    log(`<strong>Create ${type}:</strong> ${name} ${parentId ? `in ${parentId}` : 'at root'}`);
  },
  onDrop: (payload) => {
    log(`<strong>Move:</strong> ${payload.sourceId} &rarr; ${payload.targetId} (${payload.position})`);
  },
  onOpen: (_nodeId, node) => {
    log(`<strong>Open:</strong> ${node.name}`);
  },
});

const tree2 = new FileTree({
  container: document.getElementById('tree2')!,
  treeId: 'target',
  data: generateTargetTree(),
  persistence: true,
  onSelect: (_nodeId, node) => {
    log(`<strong>[Target] Select:</strong> ${node.name}`);
  },
  onExternalDrop: (payload, targetId, position) => {
    log(
      `<strong>Cross-tree drop:</strong> ${payload.nodeData.name} from "${payload.sourceTreeId}" &rarr; ${targetId} (${position})`,
    );

    // Actually add the dragged node to target tree
    const targetNode =
      position === 'inside'
        ? targetId
        : null;

    tree2.addNode(targetNode, {
      ...payload.nodeData,
      id: `imported_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    });
  },
});

// ── Update node count ────────────────────────────────

function updateNodeCount(): void {
  const count1 = document.getElementById('tree1')!.querySelectorAll('[data-node-id]').length;
  nodeCountEl.textContent = `Visible rows: ${count1}`;
}

const observer = new MutationObserver(updateNodeCount);
observer.observe(document.getElementById('tree1')!, { childList: true, subtree: true });
updateNodeCount();

// ── Toolbar buttons ──────────────────────────────────

document.getElementById('btn-expand-all')!.addEventListener('click', () => {
  tree1.expandAll();
  log('<strong>Expanded all</strong>');
});

document.getElementById('btn-collapse-all')!.addEventListener('click', () => {
  tree1.collapseAll();
  log('<strong>Collapsed all</strong>');
});

document.getElementById('btn-load-100k')!.addEventListener('click', () => {
  const start = performance.now();
  const data = generateLargeTree(100_000);
  const genTime = performance.now() - start;

  const start2 = performance.now();
  tree1.setData(data);
  const renderTime = performance.now() - start2;

  renderTimeEl.textContent = `Gen: ${genTime.toFixed(0)}ms | Render: ${renderTime.toFixed(0)}ms`;
  log(`<strong>Loaded 100K nodes</strong> — Generated in ${genTime.toFixed(0)}ms, rendered in ${renderTime.toFixed(0)}ms`);
});

document.getElementById('btn-load-10k')!.addEventListener('click', () => {
  const start = performance.now();
  const data = generateLargeTree(10_000);
  const genTime = performance.now() - start;

  const start2 = performance.now();
  tree1.setData(data);
  const renderTime = performance.now() - start2;

  renderTimeEl.textContent = `Gen: ${genTime.toFixed(0)}ms | Render: ${renderTime.toFixed(0)}ms`;
  log(`<strong>Loaded 10K nodes</strong> — Generated in ${genTime.toFixed(0)}ms, rendered in ${renderTime.toFixed(0)}ms`);
});

document.getElementById('btn-reset')!.addEventListener('click', () => {
  tree1.setData(generateSampleTree());
  renderTimeEl.textContent = '';
  log('<strong>Reset to sample tree</strong>');
});

log('FileTree demo initialized. Try right-clicking, dragging, or pressing keyboard shortcuts.');
