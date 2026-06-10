// ============================================================
// Mock data generator — creates large tree structures for demo
// ============================================================

import type { TreeNodeData } from '../src/types';

const FILE_EXTENSIONS = [
  'ts', 'tsx', 'js', 'jsx', 'json', 'css', 'scss', 'html',
  'md', 'txt', 'svg', 'png', 'yml', 'sh', 'py', 'lock',
];

let idCounter = 0;

function genId(): string {
  return `node_${++idCounter}`;
}

function randomExt(): string {
  return FILE_EXTENSIONS[Math.floor(Math.random() * FILE_EXTENSIONS.length)];
}

/** Generate a realistic project tree */
export function generateSampleTree(): TreeNodeData[] {
  idCounter = 0;
  return [
    dir('src', [
      dir('components', [
        dir('ui', [
          file('Button.tsx'),
          file('Input.tsx'),
          file('Modal.tsx'),
          file('Dropdown.tsx'),
          file('Tooltip.tsx'),
          file('index.ts'),
        ]),
        dir('layout', [
          file('Header.tsx'),
          file('Sidebar.tsx'),
          file('Footer.tsx'),
          file('MainContent.tsx'),
          file('index.ts'),
        ]),
        dir('forms', [
          file('LoginForm.tsx'),
          file('RegisterForm.tsx'),
          file('SearchForm.tsx'),
          file('validation.ts'),
        ]),
      ]),
      dir('hooks', [
        file('useAuth.ts'),
        file('useFetch.ts'),
        file('useLocalStorage.ts'),
        file('useDebounce.ts'),
        file('useTheme.ts'),
      ]),
      dir('utils', [
        file('api.ts'),
        file('helpers.ts'),
        file('constants.ts'),
        file('formatters.ts'),
        file('validators.ts'),
      ]),
      dir('styles', [
        file('globals.css'),
        file('variables.css'),
        file('reset.css'),
        file('animations.css'),
      ]),
      dir('types', [
        file('index.ts'),
        file('api.ts'),
        file('models.ts'),
      ]),
      dir('services', [
        file('auth.service.ts'),
        file('user.service.ts'),
        file('api.service.ts'),
        file('storage.service.ts'),
      ]),
      file('App.tsx'),
      file('main.tsx'),
      file('vite-env.d.ts'),
    ]),
    dir('public', [
      file('favicon.ico'),
      file('robots.txt'),
      file('manifest.json'),
      dir('images', [
        file('logo.svg'),
        file('hero.png'),
        file('avatar-default.png'),
      ]),
    ]),
    dir('tests', [
      dir('unit', [
        file('helpers.test.ts'),
        file('validators.test.ts'),
        file('formatters.test.ts'),
      ]),
      dir('integration', [
        file('auth.test.ts'),
        file('api.test.ts'),
      ]),
      file('setup.ts'),
    ]),
    dir('docs', [
      file('README.md'),
      file('CONTRIBUTING.md'),
      file('CHANGELOG.md'),
      file('API.md'),
    ]),
    dir('.github', [
      dir('workflows', [
        file('ci.yml'),
        file('deploy.yml'),
      ]),
      file('CODEOWNERS'),
    ]),
    file('package.json'),
    file('package-lock.json'),
    file('tsconfig.json'),
    file('vite.config.ts'),
    file('.gitignore'),
    file('.eslintrc.json'),
    file('.prettierrc'),
    file('README.md'),
    file('LICENSE'),
  ];
}

/** Generate a second smaller tree for cross-tree drag demo */
export function generateTargetTree(): TreeNodeData[] {
  return [
    dir('output', [
      dir('build', [
        file('bundle.js'),
        file('bundle.css'),
        file('index.html'),
      ]),
      dir('assets', [
        file('logo.svg'),
      ]),
    ]),
    dir('temp', []),
    file('notes.txt'),
  ];
}

/** Generate a massive tree with N nodes for performance testing */
export function generateLargeTree(targetCount: number): TreeNodeData[] {
  idCounter = 0;
  const root: TreeNodeData[] = [];
  let count = 0;

  // Strategy: create ~sqrt(N) directories, each with ~sqrt(N) files
  const dirsCount = Math.max(10, Math.ceil(Math.sqrt(targetCount)));
  const filesPerDir = Math.ceil(targetCount / dirsCount);

  for (let d = 0; d < dirsCount && count < targetCount; d++) {
    const children: TreeNodeData[] = [];
    const subDirCount = Math.min(3, Math.floor(Math.random() * 5));

    // Add some subdirectories
    for (let s = 0; s < subDirCount && count < targetCount; s++) {
      const subChildren: TreeNodeData[] = [];
      const subFileCount = Math.min(
        filesPerDir / 4,
        targetCount - count,
      );
      for (let f = 0; f < subFileCount && count < targetCount; f++) {
        subChildren.push(file(`file_${count}.${randomExt()}`));
        count++;
      }
      children.push(dir(`subdir_${d}_${s}`, subChildren));
      count++;
    }

    // Fill remaining with files
    const remainingFiles = Math.min(filesPerDir, targetCount - count);
    for (let f = 0; f < remainingFiles && count < targetCount; f++) {
      children.push(file(`data_${count}.${randomExt()}`));
      count++;
    }

    root.push(dir(`folder_${d}`, children));
    count++;
  }

  return root;
}

function dir(name: string, children: TreeNodeData[] = []): TreeNodeData {
  return { id: genId(), name, type: 'directory', children };
}

function file(name: string): TreeNodeData {
  return { id: genId(), name, type: 'file' };
}
