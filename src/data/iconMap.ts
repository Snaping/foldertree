/**
 * Maps file extensions to icon colors.
 * SVG path data is in the Icons components.
 */
export const EXTENSION_COLORS: Record<string, string> = {
  ts: '#3178c6',
  tsx: '#3178c6',
  js: '#f7df1e',
  jsx: '#61dafb',
  css: '#563d7c',
  scss: '#cf649a',
  less: '#1d365d',
  html: '#e34c26',
  htm: '#e34c26',
  json: '#cbcb41',
  md: '#519aba',
  markdown: '#519aba',
  svg: '#ffb13b',
  png: '#a074c4',
  jpg: '#a074c4',
  gif: '#a074c4',
  ico: '#cbcb41',
  py: '#3572a5',
  rs: '#dea584',
  go: '#00add8',
  java: '#b07219',
  yaml: '#cb171e',
  yml: '#cb171e',
  toml: '#9c4221',
  txt: '#89b4ac',
  sh: '#89e051',
  bash: '#89e051',
  sql: '#e38c00',
  xml: '#0060ac',
  vue: '#41b883',
  svelte: '#ff3e00',
  lock: '#89b4ac',
  gitignore: '#f05032',
  env: '#ecd53f',
  default: '#969696',
};

export function getIconColor(extension?: string): string {
  if (!extension) return EXTENSION_COLORS.default;
  return EXTENSION_COLORS[extension.toLowerCase()] || EXTENSION_COLORS.default;
}
