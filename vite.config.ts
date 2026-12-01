import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Serves EduSphere/assets/* at /assets/* during dev without colliding with public/assets/aistudio
      {
        name: 'serve-edusphere-assets',
        configureServer(server) {
          server.middlewares.use('/assets', (req, res, next) => {
            const cleanUrl = (req.url || '').split('?')[0];
            const candidate = path.resolve(__dirname, 'EduSphere/assets', cleanUrl.replace(/^\/+/, ''));
            if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
              const ext = path.extname(candidate).toLowerCase();
              const mimeMap: Record<string, string> = {
                '.jpg': 'image/jpeg',
                '.jpeg': 'image/jpeg',
                '.png': 'image/png',
                '.svg': 'image/svg+xml',
                '.webp': 'image/webp',
              };
              res.setHeader('Content-Type', mimeMap[ext] || 'application/octet-stream');
              fs.createReadStream(candidate).pipe(res);
              return;
            }
            next();
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const eduAssets = path.resolve(__dirname, 'EduSphere/assets');
          const distEduAssets = path.resolve(distDir, 'assets');
          if (fs.existsSync(distDir) && fs.existsSync(eduAssets)) {
            fs.cpSync(eduAssets, distEduAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
