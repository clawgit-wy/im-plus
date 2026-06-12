import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import { resolve } from 'node:path'

/**
 * Vite 配置（Tauri 2.0 适配）
 *
 * - 固定端口 5173，便于 Tauri devUrl 对接
 * - 关闭 HMR 文件监听 Tauri 产物，避免重复触发
 * - 支持 TAURI_PLATFORM 环境变量
 */
const host = process.env.TAURI_DEV_HOST

export default defineConfig(async () => ({
  plugins: [vue(), UnoCSS()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  // 兼容 Tauri Webview
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: 'ws',
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // 忽略 src-tauri 目录避免热更新循环
      ignored: ['**/src-tauri/**'],
    },
    proxy: {
      '/api/dify': {
        target: 'https://api.dify.ai/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/dify/, ''),
      },
    },
  },
  // Tauri 使用固定的浏览器目标
  build: {
    target: process.env.TAURI_PLATFORM === 'windows' ? 'chrome105' : 'safari13',
    minify: !process.env.TAURI_DEBUG ? 'esbuild' : false,
    sourcemap: !!process.env.TAURI_DEBUG,
  },
  envPrefix: ['VITE_', 'TAURI_'],
}))
