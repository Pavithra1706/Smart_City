import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Port 5173 is fixed on purpose: the Spring Boot backend only allows CORS from
// http://localhost:5173 and builds its account-activation e-mail links for it.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
});
