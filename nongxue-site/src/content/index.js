// 讲义内容：src/content/<slug>.agr.md 以原始字符串载入
const modules = import.meta.glob('./*.agr.md', { eager: true, query: '?raw', import: 'default' })

const map = {}
for (const p of Object.keys(modules)) {
  const slug = p.replace(/^\.\//, '').replace(/\.agr\.md$/, '')
  map[slug] = modules[p]
}

export function getRaw(slug) {
  return map[slug] || ''
}

export function hasContent(slug) {
  return Boolean(map[slug])
}

export function listSlugs() {
  return Object.keys(map)
}