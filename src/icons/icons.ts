// ============================================================
// Built-in SVG icon definitions
// ============================================================

export const ICONS: Record<string, string> = {
  // Twistie chevron (expand/collapse arrow)
  chevron: `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="1.2" fill="none"/></svg>`,

  // Loading spinner
  loading: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.5" stroke-dasharray="28" stroke-dashoffset="8" opacity="0.6"><animateTransform attributeName="transform" type="rotate" from="0 8 8" to="360 8 8" dur="0.8s" repeatCount="indefinite"/></circle></svg>`,

  // Default file icon
  file: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 1h5.5L13 4.5V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" stroke="#8b949e" stroke-width="1" fill="none"/><path d="M9 1v4h4" stroke="#8b949e" stroke-width="1" fill="none"/></svg>`,

  // Folder closed
  folder: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M1.5 3C1.5 2.44772 1.94772 2 2.5 2H6L7.5 4H13.5C14.0523 4 14.5 4.44772 14.5 5V13C14.5 13.5523 14.0523 14 13.5 14H2.5C1.94772 14 1.5 13.5523 1.5 13V3Z" fill="#c09553" opacity="0.9"/></svg>`,

  // Folder open
  folderOpen: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M1.5 3C1.5 2.44772 1.94772 2 2.5 2H6L7.5 4H13.5C14.0523 4 14.5 4.44772 14.5 5V6H3.5L1.5 13V3Z" fill="#c09553" opacity="0.9"/><path d="M1.5 13L3.5 6H14.5L12.5 13H1.5Z" fill="#d4a86a" opacity="0.9"/></svg>`,

  // TypeScript
  typescript: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="1.5" fill="#3178c6"/><text x="8" y="11.5" text-anchor="middle" fill="white" font-size="8" font-weight="bold" font-family="monospace">TS</text></svg>`,

  // JavaScript
  javascript: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="1.5" fill="#f1e05a"/><text x="8" y="11.5" text-anchor="middle" fill="#333" font-size="8" font-weight="bold" font-family="monospace">JS</text></svg>`,

  // JSON
  json: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="1.5" fill="#292929" stroke="#6d8086" stroke-width="0.5"/><text x="8" y="11.5" text-anchor="middle" fill="#cbcb41" font-size="6" font-weight="bold" font-family="monospace">{}</text></svg>`,

  // HTML
  html: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="1.5" fill="#e44d26"/><text x="8" y="11.5" text-anchor="middle" fill="white" font-size="6" font-weight="bold" font-family="monospace">&lt;&gt;</text></svg>`,

  // CSS
  css: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="1.5" fill="#563d7c"/><text x="8" y="11.5" text-anchor="middle" fill="white" font-size="7" font-weight="bold" font-family="monospace">#</text></svg>`,

  // Markdown
  markdown: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="1.5" fill="#083fa1"/><text x="8" y="11.5" text-anchor="middle" fill="white" font-size="8" font-weight="bold" font-family="monospace">M</text></svg>`,

  // Image
  image: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1.5" y="2.5" width="13" height="11" rx="1" stroke="#a074c4" stroke-width="1" fill="none"/><circle cx="5" cy="6" r="1.5" fill="#a074c4"/><path d="M1.5 11l3.5-3 3 2.5 2-1.5 4 3.5" stroke="#a074c4" stroke-width="1" fill="none"/></svg>`,

  // Git
  git: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="1.5" fill="#f05032" opacity="0.15"/><path d="M8 3v10M5 6h6" stroke="#f05032" stroke-width="1.5" stroke-linecap="round"/></svg>`,

  // Config/settings
  config: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="3" stroke="#6d8086" stroke-width="1.2" fill="none"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41" stroke="#6d8086" stroke-width="1" stroke-linecap="round"/></svg>`,

  // SVG file
  svg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="1.5" fill="#ffb13b" opacity="0.2" stroke="#ffb13b" stroke-width="0.5"/><text x="8" y="11" text-anchor="middle" fill="#ffb13b" font-size="5.5" font-weight="bold" font-family="monospace">SVG</text></svg>`,

  // Python
  python: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="1.5" fill="#3572A5"/><text x="8" y="11.5" text-anchor="middle" fill="white" font-size="8" font-weight="bold" font-family="monospace">Py</text></svg>`,

  // YAML
  yaml: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="1.5" fill="#cb171e" opacity="0.15" stroke="#cb171e" stroke-width="0.5"/><text x="8" y="11" text-anchor="middle" fill="#cb171e" font-size="5.5" font-weight="bold" font-family="monospace">YML</text></svg>`,

  // Shell/Bash
  shell: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="1.5" fill="#1b1f23"/><text x="8" y="11.5" text-anchor="middle" fill="#89e051" font-size="8" font-weight="bold" font-family="monospace">$</text></svg>`,

  // Lock file
  lock: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="4" y="7" width="8" height="7" rx="1" fill="#6d8086" opacity="0.6"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="#6d8086" stroke-width="1.2" fill="none"/></svg>`,

  // Text file
  text: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 1h5.5L13 4.5V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" stroke="#8b949e" stroke-width="1" fill="none"/><path d="M5 7h6M5 9h6M5 11h4" stroke="#8b949e" stroke-width="0.8" stroke-linecap="round"/></svg>`,

  // Context menu icons
  newFile: `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 1h5.5L13 4.5V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" stroke="currentColor" stroke-width="1" fill="none"/><path d="M8 7v4M6 9h4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>`,

  newFolder: `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M1.5 3C1.5 2.44772 1.94772 2 2.5 2H6L7.5 4H13.5C14.0523 4 14.5 4.44772 14.5 5V13C14.5 13.5523 14.0523 14 13.5 14H2.5C1.94772 14 1.5 13.5523 1.5 13V3Z" fill="none" stroke="currentColor" stroke-width="1"/><path d="M8 7.5v3M6.5 9h3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>`,

  rename: `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M11.5 1.5l3 3-9 9H2.5v-3l9-9z" stroke="currentColor" stroke-width="1" fill="none"/></svg>`,

  delete: `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M5.5 2V1h5v1M2 3h12M3.5 3l1 11h7l1-11" stroke="currentColor" stroke-width="1" fill="none"/></svg>`,
};
