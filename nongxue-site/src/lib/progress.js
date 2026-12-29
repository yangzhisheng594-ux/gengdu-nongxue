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

function safeGet(key) {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key)
  } catch {
    return null
  }
}

export function loadProgress() {
  const p = safeParse(safeGet(KEY), null)
  const obj = p && typeof p === 'object' && !Array.isArray(p) ? p : {}
  const read = Array.isArray(obj.read) ? obj.read.filter((x) => typeof x === 'string') : []
  const starred = Array.isArray(obj.starred) ? obj.starred.filter((x) => typeof x === 'string') : []
  return { read, starred }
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
  const list = safeParse(safeGet(RECENT_KEY), [])
  if (!Array.isArray(list)) return []
  return list.filter((x) => x && typeof x === 'object' && typeof x.section === 'string')
}

export function pushRecent(item) {
  const list = loadRecent().filter((x) => x.section !== item.section)
  list.unshift({ ...item, ts: Date.now() })
  const clipped = list.slice(0, 6)
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(clipped))
  } catch {}
  return clipped
}