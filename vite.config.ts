
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/saferide_qr_web_app/',
  plugins: [react()],
  publicDir: 'assets',
});
