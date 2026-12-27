import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/receita': {
        target: 'https://www.receitaws.com.br',
        changeOrigin: true,
        rewrite: (path) =>
          path.replace(/^\/api\/receita/, '/v1/cnpj'),
      },
    },
  },
})
