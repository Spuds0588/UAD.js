import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(process.cwd(), 'src/index.js'),
      name: 'UadJS',
      fileName: 'uad',
      // ES module (dist/uad.js), UMD for Node/legacy bundlers
      // (dist/uad.umd.cjs), and IIFE for plain <script> tags
      // (dist/uad.iife.js, exposes window.UadJS).
      formats: ['es', 'umd', 'iife']
    },
    // Bundle fast-xml-parser so the consumer has zero dependencies.
    rollupOptions: { external: [] }
  }
});
