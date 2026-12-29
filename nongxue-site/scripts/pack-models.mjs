// 把 src-assets/models/*.glb 拆成按鱼种独立的 base64 脚本（file:// 可加载，页面按需注入）
// 用法：node scripts/pack-models.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'src-assets', 'models')
const outDir = path.join(root, 'public', 'interactive', 'vendor', 'models')

const MAP = {
  koi: '06_koi.glb',
  bass: '09_largemouth_bass.glb',
  catfish: '18_channel_catfish.glb',
  trout: '10_rainbow_trout.glb'
}

fs.mkdirSync(outDir, { recursive: true })
for (const [key, file] of Object.entries(MAP)) {
  const p = path.join(srcDir, file)
  if (!fs.existsSync(p)) throw new Error('missing ' + p)
  const b64 = fs.readFileSync(p).toString('base64')
  const out = path.join(outDir, `fish-${key}.js`)
  fs.writeFileSync(out, `window.FISH_MODEL_${key.toUpperCase()} = "${b64}";\n`)
  console.log(`fish-${key}.js`, (fs.statSync(out).size / 1024).toFixed(0) + ' KB')
}
// 清理旧的合并包，避免部署残留
const old = path.join(root, 'public', 'interactive', 'vendor', 'fish-models.js')
if (fs.existsSync(old)) fs.rmSync(old)