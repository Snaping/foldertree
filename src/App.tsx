import { useEffect, useState } from 'react';
import { TreeProvider, useTreeContext } from './store/TreeContext';
import { FileTree } from './components/FileTree/FileTree';
import { generateDemoTree, generateLargeTree, mockAsyncLoader } from './data/mockTree';
import type { NodeRecord, TreeNode } from './types';

type DemoMode = 'small' | 'large' | 'async';

function TreeLoader({ mode }: { mode: DemoMode }) {
  const { dispatch } = useTreeContext();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    // Use setTimeout to let the UI show loading state
    const timer = setTimeout(() => {
      if (mode === 'small') {
        const { nodes, rootIds } = generateDemoTree();
        dispatch({ type: 'LOAD_INITIAL', nodes, rootIds, expandedIds: ['root', 'src', 'src-comp'] });
      } else if (mode === 'large') {
        const { nodes, rootIds } = generateLargeTree(100000);
        dispatch({ type: 'LOAD_INITIAL', nodes, rootIds });
      } else {
        // Async mode: create root nodes that load children lazily
        const nodes: NodeRecord = {};
        const rootIds: string[] = [];
        for (let i = 0; i < 5; i++) {
          const id = `async-root-${i}`;
          nodes[id] = {
            id,
            name: `remote-project-${i}`,
            type: 'directory',
            parentId: null,
            depth: 0,
            children: [],
            isLoaded: false,
          };
          rootIds.push(id);
        }
        dispatch({ type: 'LOAD_INITIAL', nodes, rootIds });
      }
      setLoading(false);
    }, 10);

    return () => clearTimeout(timer);
  }, [mode, dispatch]);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        color: '#888',
        fontSize: 14,
      }}>
        Generating tree...
      </div>
    );
  }

  return (
    <FileTree
      asyncLoader={mode === 'async' ? mockAsyncLoader : undefined}
      treeId={mode}
    />
  );
}

function AppContent() {
  const [mode, setMode] = useState<DemoMode>('small');

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: '#1e1e1e',
    }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '8px 16px',
        background: '#333333',
        borderBottom: '1px solid #454545',
        fontSize: 13,
        color: '#cccccc',
        flexShrink: 0,
      }}>
        <span style={{ fontWeight: 600, fontSize: 14 }}>VS Code File Tree Demo</span>
        <span style={{ color: '#666' }}>|</span>

        <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <input
            type="radio"
            name="mode"
            checked={mode === 'small'}
            onChange={() => setMode('small')}
          />
          Small Tree
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <input
            type="radio"
            name="mode"
            checked={mode === 'large'}
            onChange={() => setMode('large')}
          />
          100k Nodes
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <input
            type="radio"
            name="mode"
            checked={mode === 'async'}
            onChange={() => setMode('async')}
          />
          Async Loading
        </label>

        <span style={{ color: '#666' }}>|</span>
        <span style={{ color: '#888', fontSize: 12 }}>
          Arrow keys to navigate • Enter to expand • F2 to rename • Right-click for menu • Drag & drop to move
        </span>
      </div>

      {/* Tree container */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <TreeLoader key={mode} mode={mode} />
      </div>
    </div>
  );
}

function App() {
  return (
    <TreeProvider>
      <AppContent />
    </TreeProvider>
  );
}

export default App;
