import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/Camel/',
  plugins: [react()],
  build: {
    outDir: 'docs'
  }
});