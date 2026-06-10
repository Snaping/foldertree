import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'FileTree',
      formats: ['es', 'umd'],
      fileName: (format) => `filetree.${format === 'es' ? 'es.js' : 'umd.cjs'}`,
    },
    rollupOptions: {
      output: {
        assetFileNames: 'filetree.[ext]',
      },
    },
  },
});
