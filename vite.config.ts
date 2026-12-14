import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Relative base: the same build works on Netlify, a domain root or any sub-folder.
export default defineConfig({ base: './', plugins: [react()] });
