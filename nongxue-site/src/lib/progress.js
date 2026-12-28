// 学习进度 / 错题本 / 最近学习：全部存 localStorage，与 Unimathity 的 /api/progress/ 本地化对应
const KEY = 'nongxue.progress.v1'
const RECENT_KEY = 'nongxue.recent.v1'

function safeParse(s, fallback) {
  try {
    return JSON.parse(s) || fallback
  } catch {
    return fallback
  }
}

export function loadProgress() {
  if (typeof localStorage === 'undefined') return { read: [], starred: [] }
  const p = safeParse(localStorage.getItem(KEY), { read: [], starred: [] })
  return { read: p.read || [], starred: p.starred || [] }
}

function save(p) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {}
}

export function isRead(slug) {
  return loadProgress().read.includes(slug)
}

export function markRead(slug) {
  const p = loadProgress()
  if (!p.read.includes(slug)) {
    p.read.push(slug)
    save(p)
  }
}

export function toggleStar(id) {
  const p = loadProgress()
  const i = p.starred.indexOf(id)
  if (i > -1) p.starred.splice(i, 1)
  else p.starred.push(id)
  save(p)
  return p.starred.includes(id)
}

export function isStarred(id) {
  return loadProgress().starred.includes(id)
}

// 最近学习：{ library, course, section, title, courseTitle, ts }
export function loadRecent() {
  if (typeof localStorage === 'undefined') return []
  return safeParse(localStorage.getItem(RECENT_KEY), [])
}

export function pushRecent(item) {
  const list = loadRecent().filter((x) => x.section !== item.section)
  list.unshift({ ...item, ts: Date.now() })
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)))
  } catch {}
  return list.slice(0, 6)
}