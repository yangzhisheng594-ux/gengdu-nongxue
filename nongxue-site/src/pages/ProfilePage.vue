<script setup>
import { computed, ref } from 'vue'
import { COURSES, flattenCourse } from '../data/catalog'
import { getRaw } from '../content'
import { parseTemplate } from '../lib/parser'
import { loadProgress, loadRecent, toggleStar } from '../lib/progress'

const LIB_PATH = { knowledge: '/knowledge', exercise: '/exercises', cramming: '/cramming' }
const LIB_TITLE = { knowledge: '知识库', exercise: '习题库', cramming: '速览' }

const lookup = new Map()
for (const lib of ['knowledge', 'exercise', 'cramming']) {
  for (const c of COURSES[lib]) {
    for (const s of flattenCourse(lib, c).items) {
      lookup.set(s.slug, { lib, course: c.slug, courseTitle: c.title, num: s.num, title: s.title })
    }
  }
}

const tick = ref(0)
const mode = ref('read')

const progress = computed(() => {
  tick.value
  return loadProgress()
})

const readItems = computed(() =>
  [...progress.value.read]
    .reverse()
    .map((slug) => {
      const meta = lookup.get(slug)
      if (!meta) return null
      return { slug, ...meta, to: { path: LIB_PATH[meta.lib], query: { course: meta.course, section: slug } } }
    })
    .filter(Boolean)
)

const starItems = computed(() =>
  [...progress.value.starred]
    .reverse()
    .map((id) => {
      const [left, p] = id.split('#p')
      const idx = Number(p)
      const [lib, course, slug] = left.split('/')
      const meta = lookup.get(slug)
      if (!meta || !Number.isFinite(idx)) return null
      const raw = getRaw(slug)
      const blocks = raw ? parseTemplate(raw) : []
      const prob = blocks[idx]
      if (!prob || prob.type !== 'problem') return null
      return {
        id,
        label: prob.label,
        category: prob.category,
        level: prob.level,
        meta,
        to: { path: LIB_PATH[meta.lib] || '/knowledge', query: { course: meta.course, section: slug } }
      }
    })
    .filter(Boolean)
)

function timeAgo(ts) {
  const d = Date.now() - ts
  if (d < 60 * 1000) return '刚刚'
  if (d < 3600 * 1000) return Math.floor(d / 60000) + ' 分钟前'
  if (d < 86400 * 1000) return Math.floor(d / 3600000) + ' 小时前'
  return Math.floor(d / 86400000) + ' 天前'
}

const recentItems = computed(() => {
  tick.value
  return loadRecent()
})

function unstar(id) {
  toggleStar(id)
  tick.value++
}

function clearAll() {
  if (!window.confirm('确定清空本机保存的学习进度、收藏和最近学习记录吗？')) return
  try {
    localStorage.removeItem('nongxue.progress.v1')
    localStorage.removeItem('nongxue.recent.v1')
  } catch {}
  tick.value++
}

const tabs = computed(() => [
  { key: 'read', label: '已读讲义', n: readItems.value.length },
  { key: 'star', label: '我的收藏', n: starItems.value.length },
  { key: 'recent', label: '最近学习', n: recentItems.value.length }
])
</script>

<template>
  <div class="profile-page page-frame">
    <section class="user-card">
      <div class="avatar serif">耕</div>
      <div class="user-info">
        <h1 class="user-name serif">华农同学</h1>
        <p class="user-sub">本地访客 · 学习记录只存在这台设备的浏览器里，不上传</p>
      </div>
      <div class="user-stats">
        <div class="u-stat">
          <div class="u-num serif">{{ readItems.length }}</div>
          <div class="u-label">已读讲义</div>
        </div>
        <div class="u-stat">
          <div class="u-num serif">{{ starItems.length }}</div>
          <div class="u-label">收藏例题</div>
        </div>
        <div class="u-stat">
          <div class="u-num serif">{{ recentItems.length }}</div>
          <div class="u-label">最近学习</div>
        </div>
      </div>
    </section>

    <div class="profile-bar">
      <div class="p-tabs">
        <button
          v-for="t in tabs"
          :key="t.key"
          class="p-tab"
          :class="{ active: mode === t.key }"
          @click="mode = t.key"
        >{{ t.label }}<span class="p-tab-n">{{ t.n }}</span></button>
      </div>
      <button class="btn-ghost clear-btn" @click="clearAll">清空本地记录</button>
    </div>

    <!-- 已读讲义 -->
    <div v-if="mode === 'read'" class="p-list">
      <div v-if="!readItems.length" class="p-empty">
        还没有读完的讲义。去 <RouterLink to="/knowledge" class="p-inline-link">知识库</RouterLink> 打开第一节，读完会自动记在这里。
      </div>
      <RouterLink v-for="it in readItems" :key="it.slug" :to="it.to" class="p-row">
        <span class="p-tag">{{ LIB_TITLE[it.lib] }}</span>
        <span class="p-main">
          <span class="p-title serif">{{ it.num }} {{ it.title }}</span>
          <span class="p-sub">{{ it.courseTitle }}</span>
        </span>
        <span class="p-go">继续读 →</span>
      </RouterLink>
    </div>

    <!-- 我的收藏 -->
    <div v-else-if="mode === 'star'" class="p-list">
      <div v-if="!starItems.length" class="p-empty">
        还没有收藏的题。在讲义例题右上角点「☆ 收藏」，就会出现在这里。
      </div>
      <div v-for="it in starItems" :key="it.id" class="p-row">
        <span class="p-tag">收藏</span>
        <span class="p-main">
          <span class="p-title serif">{{ it.label }}<template v-if="it.category"> · {{ it.category }}</template></span>
          <span class="p-sub">{{ it.meta.courseTitle }} · {{ it.meta.num }} {{ it.meta.title }}<template v-if="it.level"> · {{ it.level }}</template></span>
        </span>
        <RouterLink :to="it.to" class="p-go">去做题 →</RouterLink>
        <button class="p-unstar" @click="unstar(it.id)">取消收藏</button>
      </div>
    </div>

    <!-- 最近学习 -->
    <div v-else class="p-list">
      <div v-if="!recentItems.length" class="p-empty">还没有学习记录。</div>
      <RouterLink
        v-for="r in recentItems"
        :key="r.section"
        :to="{ path: LIB_PATH[r.library] || '/knowledge', query: { course: r.course, section: r.section } }"
        class="p-row"
      >
        <span class="p-tag">{{ LIB_TITLE[r.library] }}</span>
        <span class="p-main">
          <span class="p-title serif">{{ r.title }}</span>
          <span class="p-sub">{{ r.courseTitle }}</span>
        </span>
        <span class="p-go">{{ timeAgo(r.ts) }} →</span>
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.profile-page {
  padding-top: 36px;
}
.user-card {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  padding: 26px 28px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
}
.avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--navy);
  color: #f3efe4;
  font-size: 28px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.user-info {
  flex: 1;
  min-width: 180px;
}
.user-name {
  margin: 0 0 4px;
  font-size: 24px;
  font-weight: 700;
  color: var(--ink);
}
.user-sub {
  margin: 0;
  font-size: 13px;
  color: var(--muted);
}
.user-stats {
  display: flex;
  gap: 28px;
}
.u-stat {
  text-align: center;
}
.u-num {
  font-size: 28px;
  font-weight: 700;
  color: var(--navy);
  line-height: 1.2;
}
.u-label {
  font-size: 12.5px;
  color: var(--muted);
}

.profile-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 24px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--line);
}
.p-tabs {
  display: flex;
  gap: 22px;
}
.p-tab {
  position: relative;
  background: none;
  border: 0;
  padding: 6px 0 10px;
  font-size: 15px;
  color: #5a6373;
  cursor: pointer;
}
.p-tab.active {
  color: var(--ink);
  font-weight: 600;
}
.p-tab.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -11px;
  height: 2px;
  background: var(--ink);
}
.p-tab-n {
  margin-left: 5px;
  font-size: 12px;
  color: var(--muted);
  font-weight: 400;
}
.clear-btn {
  padding: 5px 12px;
  font-size: 12.5px;
  color: var(--muted);
}

.p-list {
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.p-empty {
  padding: 44px 16px;
  text-align: center;
  color: var(--muted);
  font-size: 14px;
  border: 1px dashed var(--line);
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.5);
}
.p-inline-link {
  color: var(--accent);
  border-bottom: 1px solid var(--accent);
}
.p-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  transition: border-color 0.2s ease;
}
.p-row:hover {
  border-color: #b9c2d1;
}
.p-tag {
  flex-shrink: 0;
  font-size: 11.5px;
  color: var(--accent);
  background: #fdf6ee;
  border: 1px solid #ebcfae;
  border-radius: 3px;
  padding: 1px 7px;
}
.p-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.p-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--ink);
  line-height: 1.45;
}
.p-sub {
  font-size: 12.5px;
  color: var(--muted);
}
.p-go {
  flex-shrink: 0;
  font-size: 13px;
  color: var(--accent);
  font-weight: 600;
}
.p-unstar {
  flex-shrink: 0;
  background: none;
  border: 1px solid var(--line);
  border-radius: 3px;
  padding: 3px 10px;
  font-size: 12px;
  color: var(--muted);
  cursor: pointer;
}
.p-unstar:hover {
  border-color: #d9a3a3;
  color: #b4531f;
}
@media (max-width: 760px) {
  .profile-page {
    padding-top: 22px;
  }
  .user-card {
    padding: 18px 16px;
    gap: 14px;
  }
  .avatar {
    width: 50px;
    height: 50px;
    font-size: 22px;
  }
  .user-stats {
    width: 100%;
    justify-content: space-between;
    gap: 0;
  }
  .p-row {
    flex-wrap: wrap;
    padding: 12px 14px;
    gap: 8px 10px;
  }
  .p-main {
    flex-basis: calc(100% - 70px);
  }
}
</style>