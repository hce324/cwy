import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 财务云 Web 前端：Vite + React 18 构建配置
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          echarts: ['echarts'],
          antd: ['antd', '@ant-design/icons', '@ant-design/pro-components']
        }
      }
    }
  }
});
