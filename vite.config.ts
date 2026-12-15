/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves a project site under /<repository>/ (case-sensitive).
export default defineConfig({
  base: '/IPSC-WhatIf/',
  plugins: [react()],
  test: {
    include: ['{src,fixtures,scripts}/**/*.test.{ts,tsx}'],
  },
});
