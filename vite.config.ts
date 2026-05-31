import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/Latte/',
  plugins: [react()],
  build: {
    outDir: 'docs'
  }
});