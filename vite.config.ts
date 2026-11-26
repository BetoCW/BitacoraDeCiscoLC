import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { execFile } from 'child_process';

// Botón "Actualizar": baja los cambios de GitHub con git pull.
// --ff-only --no-rebase (ignora pull.rebase del equipo) nunca mezcla ni pisa cambios locales; si los hay, git se niega y se muestra el mensaje.
// Las reservas viven en el navegador (localStorage), así que actualizar no las toca.
const actualizarDesdeGithub = (): Plugin => ({
  name: 'actualizar-desde-github',
  configureServer(server) {
    server.middlewares.use('/api/actualizar', (req, res) => {
      if (req.method !== 'POST') { res.statusCode = 405; res.end(); return; }
      const git = (args: string[]) => new Promise<string>((resolve, reject) =>
        execFile('git', args, { cwd: __dirname }, (err, stdout, stderr) =>
          err ? reject(new Error((stderr || err.message).trim())) : resolve(stdout.trim())));
      (async () => {
        const antes = await git(['rev-parse', 'HEAD']);
        const salida = await git(['pull', '--ff-only', '--no-rebase']);
        const cambios = antes === await git(['rev-parse', 'HEAD'])
          ? '' : await git(['diff', '--name-only', antes, 'HEAD']);
        return { ok: true, salida, actualizado: cambios !== '', dependencias: /package(-lock)?\.json/.test(cambios) };
      })()
        .catch((e: Error) => ({ ok: false, salida: e.message }))
        .then(r => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(r)); });
    });
  },
});

export default defineConfig({
  plugins: [react(), actualizarDesdeGithub()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
