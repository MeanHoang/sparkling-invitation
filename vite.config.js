import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { handleApiRequest } from './server/api.js';

// In dev, the same API handler used in production runs inside the Vite server (one process, one port).
function invitationApiPlugin() {
  return {
    name: 'invitation-api',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        if (!(await handleApiRequest(request, response))) next();
      });
    },
  };
}

export default defineConfig({
  plugins: [preact(), invitationApiPlugin()],
  build: { target: 'es2020', chunkSizeWarningLimit: 300 },
});
