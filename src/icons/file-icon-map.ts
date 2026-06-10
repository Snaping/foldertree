// ============================================================
// Extension to icon name mapping
// ============================================================

export const FILE_ICON_MAP: Record<string, string> = {
  // TypeScript
  ts: 'typescript',
  tsx: 'typescript',
  mts: 'typescript',
  cts: 'typescript',

  // JavaScript
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',

  // JSON
  json: 'json',
  jsonc: 'json',
  json5: 'json',

  // HTML
  html: 'html',
  htm: 'html',

  // CSS
  css: 'css',
  scss: 'css',
  sass: 'css',
  less: 'css',
  styl: 'css',

  // Markdown
  md: 'markdown',
  mdx: 'markdown',

  // Images
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  gif: 'image',
  bmp: 'image',
  webp: 'image',
  ico: 'image',

  // SVG
  svg: 'svg',

  // Python
  py: 'python',
  pyi: 'python',
  pyw: 'python',

  // YAML
  yml: 'yaml',
  yaml: 'yaml',

  // Shell
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  fish: 'shell',

  // Text
  txt: 'text',
  log: 'text',

  // Lock files
  lock: 'lock',
};

/** Special filename to icon name mapping (takes priority over extension) */
export const FILENAME_ICON_MAP: Record<string, string> = {
  '.gitignore': 'git',
  '.gitattributes': 'git',
  '.gitmodules': 'git',
  'package.json': 'config',
  'package-lock.json': 'lock',
  'tsconfig.json': 'config',
  'tsconfig.build.json': 'config',
  'vite.config.ts': 'config',
  'vite.config.js': 'config',
  'webpack.config.js': 'config',
  'rollup.config.js': 'config',
  '.eslintrc': 'config',
  '.eslintrc.json': 'config',
  '.eslintrc.js': 'config',
  '.prettierrc': 'config',
  '.prettierrc.json': 'config',
  'Dockerfile': 'config',
  'docker-compose.yml': 'config',
  'Makefile': 'config',
  '.env': 'config',
  '.env.local': 'config',
  '.env.development': 'config',
  '.env.production': 'config',
};
