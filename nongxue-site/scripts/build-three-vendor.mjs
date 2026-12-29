// 打包 three.js 运行库为单文件经典脚本（供 public/interactive/*.html 在 file:// 与 Pages 下直接加载）
// 用法：node scripts/build-three-vendor.mjs
import { build } from 'file:///D:/zgy-build/aq/node_modules/esbuild/lib/main.js'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const entry = path.join(root, 'scripts', 'three-entry.js')
const out = path.join(root, 'public', 'interactive', 'vendor', 'three.bundle.js')
fs.mkdirSync(path.dirname(out), { recursive: true })

await build({
  entryPoints: [entry],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2019'],
  nodePaths: ['D:/zgy-build/aq/node_modules', 'D:/zgy-build/gltf-tools/node_modules'],
  outfile: out,
  logLevel: 'info'
})
const sz = fs.statSync(out).size
console.log('three.bundle.js', (sz / 1024).toFixed(0) + ' KB')