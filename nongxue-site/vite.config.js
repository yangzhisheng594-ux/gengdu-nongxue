import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

// base: './' + hash 路由 + 单文件内联：打包后可直接双击 dist/index.html 打开，无需服务器
export default defineConfig({
  plugins: [vue(), viteSingleFile()],
  base: './',
  build: {
    chunkSizeWarningLimit: 1200
  }
})