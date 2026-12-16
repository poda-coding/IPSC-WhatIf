/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// GitHub Pages serves a project site under /<repository>/ (case-sensitive).
export default defineConfig({
  base: '/IPSC-WhatIf/',
  plugins: [react()],
  test: {
    include: ['{src,fixtures,scripts}/**/*.test.{ts,tsx}'],
  },
});
