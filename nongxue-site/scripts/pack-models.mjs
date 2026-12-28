// 把 src-assets/models/*.glb 打包成可被 file:// 页面加载的 base64 脚本（避免 fetch 在本地被 CORS 拦）
// 用法：node scripts/pack-models.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'src-assets', 'models')
const out = path.join(root, 'public', 'interactive', 'vendor', 'fish-models.js')

const MAP = {
  koi: '06_koi.glb',
  bass: '09_largemouth_bass.glb',
  catfish: '18_channel_catfish.glb',
  trout: '10_rainbow_trout.glb'
}

const data = {}
for (const [key, file] of Object.entries(MAP)) {
  const p = path.join(srcDir, file)
  if (!fs.existsSync(p)) throw new Error('missing ' + p)
  data[key] = fs.readFileSync(p).toString('base64')
}
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, 'window.FISH_MODELS=' + JSON.stringify(data) + ';\n')
console.log('fish-models.js', (fs.statSync(out).size / 1024).toFixed(0) + ' KB')