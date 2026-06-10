import type { NodeRecord, TreeNode, AsyncChildrenLoader } from '../types';

const EXTENSIONS = ['ts', 'tsx', 'js', 'jsx', 'css', 'scss', 'json', 'md', 'html', 'svg', 'png', 'py', 'rs', 'go', 'java', 'yaml', 'toml', 'txt', 'sh', 'sql'];

function randomExt(): string {
  return EXTENSIONS[Math.floor(Math.random() * EXTENSIONS.length)];
}

function randomName(isDir: boolean, idx: number): string {
  const dirNames = ['src', 'lib', 'utils', 'components', 'hooks', 'styles', 'assets', 'public', 'tests', 'docs', 'config', 'scripts', 'build', 'dist', 'node_modules', 'pages', 'services', 'api', 'models', 'views', 'controllers', 'middleware', 'types', 'interfaces'];
  const fileNames = ['index', 'main', 'app', 'config', 'utils', 'helpers', 'types', 'constants', 'setup', 'test', 'mock', 'data', 'handler', 'service', 'component', 'module'];

  if (isDir) {
    return dirNames[idx % dirNames.length] + (idx >= dirNames.length ? '-' + Math.floor(idx / dirNames.length) : '');
  }
  const ext = randomExt();
  return fileNames[idx % fileNames.length] + (idx >= fileNames.length ? '-' + Math.floor(idx / fileNames.length) : '') + '.' + ext;
}

export function generateLargeTree(targetNodeCount: number): { nodes: NodeRecord; rootIds: string[] } {
  const nodes: NodeRecord = {};
  const rootIds: string[] = [];
  let idCounter = 0;
  let totalCreated = 0;

  const rootCount = 15;
  for (let i = 0; i < rootCount; i++) {
    const id = 'root-' + i;
    nodes[id] = {
      id,
      name: 'project-' + i,
      type: 'directory',
      parentId: null,
      depth: 0,
      children: [],
      isLoaded: true,
    };
    rootIds.push(id);
    totalCreated++;
  }

  const queue = [...rootIds];
  let childIdx = 0;
  while (totalCreated < targetNodeCount && queue.length > 0) {
    const parentId = queue.shift()!;
    const parent = nodes[parentId];
    const childCount = Math.floor(Math.random() * 6) + 2;

    for (let i = 0; i < childCount && totalCreated < targetNodeCount; i++) {
      const isDir = Math.random() > 0.6 && parent.depth < 8;
      const id = 'n-' + (idCounter++);
      const name = randomName(isDir, childIdx++);
      nodes[id] = {
        id,
        name,
        type: isDir ? 'directory' : 'file',
        parentId,
        depth: parent.depth + 1,
        children: isDir ? [] : undefined,
        isLoaded: true,
        extension: isDir ? undefined : name.split('.').pop(),
      };
      nodes[parentId].children!.push(id);
      if (isDir) queue.push(id);
      totalCreated++;
    }
  }

  return { nodes, rootIds };
}
export function generateDemoTree(): { nodes: NodeRecord; rootIds: string[] } {
  const nodes: NodeRecord = {};

  const add = (id: string, name: string, type: 'file' | 'directory', parentId: string | null, depth: number) => {
    const ext = type === 'file' && name.includes('.') ? name.split('.').pop() : undefined;
    nodes[id] = {
      id, name, type, parentId, depth,
      children: type === 'directory' ? [] : undefined,
      isLoaded: true,
      extension: ext,
    };
  };

  const addChild = (parentId: string, childId: string) => {
    nodes[parentId].children!.push(childId);
  };

  add('root', 'my-project', 'directory', null, 0);

  add('src', 'src', 'directory', 'root', 1);
  addChild('root', 'src');

  add('src-comp', 'components', 'directory', 'src', 2);
  addChild('src', 'src-comp');

  add('c1', 'App.tsx', 'file', 'src-comp', 3);
  addChild('src-comp', 'c1');
  add('c2', 'Header.tsx', 'file', 'src-comp', 3);
  addChild('src-comp', 'c2');
  add('c3', 'Sidebar.tsx', 'file', 'src-comp', 3);
  addChild('src-comp', 'c3');
  add('c4', 'Footer.tsx', 'file', 'src-comp', 3);
  addChild('src-comp', 'c4');
  add('c5', 'Button.tsx', 'file', 'src-comp', 3);
  addChild('src-comp', 'c5');
  add('c6', 'Modal.tsx', 'file', 'src-comp', 3);
  addChild('src-comp', 'c6');

  add('src-hooks', 'hooks', 'directory', 'src', 2);
  addChild('src', 'src-hooks');
  add('h1', 'useAuth.ts', 'file', 'src-hooks', 3);
  addChild('src-hooks', 'h1');
  add('h2', 'useTheme.ts', 'file', 'src-hooks', 3);
  addChild('src-hooks', 'h2');
  add('h3', 'useData.ts', 'file', 'src-hooks', 3);
  addChild('src-hooks', 'h3');

  add('src-utils', 'utils', 'directory', 'src', 2);
  addChild('src', 'src-utils');
  add('u1', 'format.ts', 'file', 'src-utils', 3);
  addChild('src-utils', 'u1');
  add('u2', 'api.ts', 'file', 'src-utils', 3);
  addChild('src-utils', 'u2');
  add('u3', 'helpers.ts', 'file', 'src-utils', 3);
  addChild('src-utils', 'u3');

  add('src-styles', 'styles', 'directory', 'src', 2);
  addChild('src', 'src-styles');
  add('s1', 'global.css', 'file', 'src-styles', 3);
  addChild('src-styles', 's1');
  add('s2', 'theme.scss', 'file', 'src-styles', 3);
  addChild('src-styles', 's2');
  add('s3', 'variables.css', 'file', 'src-styles', 3);
  addChild('src-styles', 's3');

  add('src-main', 'main.tsx', 'file', 'src', 2);
  addChild('src', 'src-main');
  add('src-app', 'App.css', 'file', 'src', 2);
  addChild('src', 'src-app');
  add('src-types', 'types.ts', 'file', 'src', 2);
  addChild('src', 'src-types');

  add('pub', 'public', 'directory', 'root', 1);
  addChild('root', 'pub');
  add('p1', 'index.html', 'file', 'pub', 2);
  addChild('pub', 'p1');
  add('p2', 'favicon.svg', 'file', 'pub', 2);
  addChild('pub', 'p2');
  add('p3', 'robots.txt', 'file', 'pub', 2);
  addChild('pub', 'p3');

  add('tests', 'tests', 'directory', 'root', 1);
  addChild('root', 'tests');
  add('t1', 'App.test.tsx', 'file', 'tests', 2);
  addChild('tests', 't1');
  add('t2', 'utils.test.ts', 'file', 'tests', 2);
  addChild('tests', 't2');
  add('t3', 'setup.ts', 'file', 'tests', 2);
  addChild('tests', 't3');

  add('cfg1', 'package.json', 'file', 'root', 1);
  addChild('root', 'cfg1');
  add('cfg2', 'tsconfig.json', 'file', 'root', 1);
  addChild('root', 'cfg2');
  add('cfg3', 'vite.config.ts', 'file', 'root', 1);
  addChild('root', 'cfg3');
  add('cfg4', '.gitignore', 'file', 'root', 1);
  addChild('root', 'cfg4');
  add('cfg5', 'README.md', 'file', 'root', 1);
  addChild('root', 'cfg5');
  add('cfg6', '.eslintrc.json', 'file', 'root', 1);
  addChild('root', 'cfg6');

  return { nodes, rootIds: ['root'] };
}

export const mockAsyncLoader: AsyncChildrenLoader = (parentId: string) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const children: TreeNode[] = [];
      const count = Math.floor(Math.random() * 15) + 3;
      for (let i = 0; i < count; i++) {
        const isDir = Math.random() > 0.55;
        const name = randomName(isDir, i);
        children.push({
          id: parentId + '/lazy-' + i,
          name,
          type: isDir ? 'directory' : 'file',
          parentId,
          depth: 0,
          children: isDir ? [] : undefined,
          isLoaded: !isDir,
          extension: isDir ? undefined : name.split('.').pop(),
        });
      }
      resolve(children);
    }, 400 + Math.random() * 600);
  });
};
