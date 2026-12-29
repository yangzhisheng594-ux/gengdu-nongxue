<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { COURSES, GROUPS, flattenCourse } from '../data/catalog'
import { getRaw } from '../content'
import { loadProgress, loadRecent, markRead, pushRecent } from '../lib/progress'
import BookCover from '../components/BookCover.vue'
import ContentBlocks from '../components/ContentBlocks.vue'

const route = useRoute()
const router = useRouter()

const LIB_TITLE = { knowledge: '知识库', exercise: '习题库', cramming: '速览' }
const TABS = [
  { lib: 'cramming', to: '/cramming', label: '速览', icon: 'bolt' },
  { lib: 'knowledge', to: '/knowledge', label: '讲义', icon: 'book' },
  { lib: 'exercise', to: '/exercises', label: '题集', icon: 'pen' }
]

const library = computed(() => route.meta.library || 'knowledge')
const courses = computed(() => COURSES[library.value] || [])
const libTitle = computed(() => LIB_TITLE[library.value] || '知识库')

const courseSlug = computed(() => String(route.query.course || ''))
const sectionSlug = computed(() => String(route.query.section || ''))

const course = computed(() => courses.value.find((c) => c.slug === courseSlug.value) || null)
const flat = computed(() => (course.value ? flattenCourse(library.value, course.value) : { chapters: [], items: [] }))
const section = computed(() => flat.value.items.find((s) => s.slug === sectionSlug.value) || null)
const reading = computed(() => Boolean(course.value && section.value))

const raw = computed(() => (section.value ? getRaw(section.value.slug) : ''))
const uid = computed(() => `${library.value}/${course.value ? course.value.slug : ''}/${section.value ? section.value.slug : ''}`)

// —— 本地进度刷新 ——
const tick = ref(0)
const readSet = computed(() => {
  tick.value
  return new Set(loadProgress().read)
})
const recentAll = computed(() => {
  tick.value
  return loadRecent()
})

// —— 移动端目录折叠（须在下方 immediate watch 之前初始化） ——
const tocOpen = ref(false)
function closeMobileToc() {
  tocOpen.value = false
}

// —— 路由校正：有 course 没 section、或 section 不存在 → 跳到第一节 ——
watch(
  [courseSlug, sectionSlug, library],
  () => {
    const c = course.value
    if (!courseSlug.value || !c) return
    const items = flattenCourse(library.value, c).items
    if (!items.length) return
    if (!items.some((s) => s.slug === sectionSlug.value)) {
      router.replace({ path: route.path, query: { course: c.slug, section: items[0].slug } })
    }
  },
  { immediate: true }
)

// —— 进入阅读页时记录进度与最近学习 ——
watch(
  [reading, sectionSlug, library, courseSlug],
  () => {
    if (!reading.value) return
    const s = section.value
    const c = course.value
    markRead(s.slug)
    pushRecent({ library: library.value, course: c.slug, section: s.slug, title: s.title, courseTitle: c.title })
    tick.value++
    closeMobileToc()
  },
  { immediate: true }
)

// —— 书架：搜索 / 视图 / 分组 ——
const keyword = ref('')
const viewMode = ref('grid')

watch(library, () => {
  keyword.value = ''
})

function courseSections(c) {
  if (library.value === 'knowledge') {
    return c.chapters.flatMap((ch) => ch.sections || [])
  }
  return flattenCourse(library.value, c).items
}

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const list = courses.value
  if (!kw) return list
  return list.filter((c) => {
    const hay = [
      c.title,
      c.subtitle || '',
      c.english || '',
      c.description || '',
      c.group || '',
      ...flattenCourse(library.value, c).items.map((s) => s.num + ' ' + s.title)
    ]
      .join(' ')
      .toLowerCase()
    return hay.includes(kw)
  })
})

const visibleGroups = computed(() => {
  const gs = [...new Set(courses.value.map((c) => c.group))].filter((g) => GROUPS.includes(g))
  const rest = [...new Set(courses.value.map((c) => c.group))].filter((g) => !GROUPS.includes(g))
  return [...gs, ...rest]
    .map((g) => ({ name: g, courses: filtered.value.filter((c) => c.group === g) }))
    .filter((g) => g.courses.length)
})

const recent = computed(() =>
  recentAll.value.filter((r) => r.library === library.value).slice(0, 4)
)

function readCount(c) {
  return courseSections(c).filter((s) => readSet.value.has(s.slug)).length
}

function firstLink(c) {
  const items = courseSections(c)
  const first = items.find((s) => !readSet.value.has(s.slug)) || items[0]
  if (!first) return { path: route.path }
  return { path: route.path, query: { course: c.slug, section: first.slug } }
}

function sectionLink(slug) {
  return { path: route.path, query: { course: courseSlug.value, section: slug } }
}

function timeAgo(ts) {
  const d = Date.now() - ts
  if (d < 60 * 1000) return '刚刚'
  if (d < 3600 * 1000) return Math.floor(d / 60000) + ' 分钟前'
  if (d < 86400 * 1000) return Math.floor(d / 3600000) + ' 小时前'
  return Math.floor(d / 86400000) + ' 天前'
}

// —— 阅读页：上下节 ——
const curIndex = computed(() => (reading.value ? flat.value.items.findIndex((s) => s.slug === sectionSlug.value) : -1))
const prevSec = computed(() => (curIndex.value > 0 ? flat.value.items[curIndex.value - 1] : null))
const nextSec = computed(() =>
  curIndex.value > -1 && curIndex.value < flat.value.items.length - 1 ? flat.value.items[curIndex.value + 1] : null
)

const shelfLink = computed(() => ({ path: route.path }))
</script>

<template>
  <!-- ============ 阅读页 ============ -->
  <div v-if="reading" class="reader page-frame">
    <aside class="reader-side">
      <RouterLink :to="shelfLink" class="back-link">← {{ libTitle }}</RouterLink>
      <div class="side-course">
        <div class="side-course-title serif">{{ course.title }}</div>
        <div class="side-course-meta">
          {{ flat.items.length }} 节 · 已读 {{ flat.items.filter((s) => readSet.has(s.slug)).length }}
        </div>
      </div>
      <nav class="toc" aria-label="课程目录">
        <div v-for="ch in flat.chapters" :key="ch.num" class="toc-chapter">
          <div class="toc-chapter-title">{{ ch.num }} {{ ch.title }}</div>
          <RouterLink
            v-for="s in ch.sections"
            :key="s.slug"
            :to="sectionLink(s.slug)"
            class="toc-link"
            :class="{ active: s.slug === sectionSlug }"
          >
            <span class="toc-link-num">{{ s.num }}</span>
            <span class="toc-link-title">{{ s.title }}</span>
            <span v-if="readSet.has(s.slug)" class="toc-check" title="已读">✓</span>
          </RouterLink>
        </div>
      </nav>
    </aside>

    <div class="reader-main">
      <div class="reader-topbar">
        <RouterLink :to="shelfLink" class="back-link mobile-back">← {{ libTitle }}</RouterLink>
        <div class="crumb">
          <span>{{ libTitle }}</span>
          <span class="sep">/</span>
          <span>{{ course.title }}</span>
          <span class="sep">/</span>
          <span class="crumb-cur">{{ section.num }} {{ section.title }}</span>
        </div>
      </div>

      <div class="toc-mobile">
        <button class="toc-toggle" :aria-expanded="tocOpen" aria-controls="toc-mobile-body" @click="tocOpen = !tocOpen">
          <span>目录 · {{ section.num }} {{ section.title }}</span>
          <span class="toc-toggle-icon">{{ tocOpen ? '−' : '+' }}</span>
        </button>
        <div v-if="tocOpen" id="toc-mobile-body" class="toc-mobile-body">
          <div v-for="ch in flat.chapters" :key="ch.num" class="toc-mobile-ch">
            <div class="toc-mobile-ch-title">{{ ch.num }} {{ ch.title }}</div>
            <RouterLink
              v-for="s in ch.sections"
              :key="s.slug"
              :to="sectionLink(s.slug)"
              class="toc-mobile-link"
              :class="{ active: s.slug === sectionSlug }"
            >
              {{ s.num }} {{ s.title }}
            </RouterLink>
          </div>
        </div>
      </div>

      <article class="paper">
        <ContentBlocks v-if="raw" :key="uid" :source="raw" :uid="uid" />
        <div v-else class="paper-empty">
          <div class="serif paper-empty-title">{{ section.num }} {{ section.title }}</div>
          <p>这节讲义的正文正在整理中，先看看同课程的其它小节。</p>
        </div>
      </article>

      <nav class="pager">
        <RouterLink v-if="prevSec" :to="sectionLink(prevSec.slug)" class="pager-card prev">
          <span class="pager-kicker">← 上一节</span>
          <span class="pager-title serif">{{ prevSec.num }} {{ prevSec.title }}</span>
        </RouterLink>
        <span v-else class="pager-card disabled">已经是第一节</span>
        <RouterLink v-if="nextSec" :to="sectionLink(nextSec.slug)" class="pager-card next">
          <span class="pager-kicker">下一节 →</span>
          <span class="pager-title serif">{{ nextSec.num }} {{ nextSec.title }}</span>
        </RouterLink>
        <span v-else class="pager-card disabled">已经是最后一节</span>
      </nav>
    </div>

    <div class="reader-float">
      <RouterLink v-if="prevSec" :to="sectionLink(prevSec.slug)" class="float-btn" :title="'上一节：' + prevSec.title">↑</RouterLink>
      <span v-else class="float-btn disabled">↑</span>
      <RouterLink v-if="nextSec" :to="sectionLink(nextSec.slug)" class="float-btn" :title="'下一节：' + nextSec.title">↓</RouterLink>
      <span v-else class="float-btn disabled">↓</span>
    </div>
  </div>

  <!-- ============ 书架 ============ -->
  <div v-else class="shelf page-frame">
    <h1 class="sr-only">{{ libTitle }}</h1>

    <div class="shelf-bar">
      <div class="lib-tabs">
        <RouterLink
          v-for="t in TABS"
          :key="t.lib"
          :to="t.to"
          class="lib-tab"
          :class="{ active: t.lib === library }"
        >
          <svg v-if="t.icon === 'bolt'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" /></svg>
          <svg v-else-if="t.icon === 'book'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 5.5A1.5 1.5 0 0 1 5 4h4.2c1.5 0 2.8 1.3 2.8 2.8V20c0-1.1-.9-2-2-2H5a1.5 1.5 0 0 1-1.5-1.5v-11Z" /><path d="M20.5 5.5A1.5 1.5 0 0 0 19 4h-4.2c-1.5 0-2.8 1.3-2.8 2.8V20c0-1.1.9-2 2-2H19a1.5 1.5 0 0 0 1.5-1.5v-11Z" /></svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="M13.5 6.5l4 4" /></svg>
          <span>{{ t.label }}</span>
        </RouterLink>
      </div>
      <div class="shelf-tools">
        <div class="search">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" stroke-linecap="round" />
          </svg>
          <input v-model="keyword" type="search" placeholder="搜索课程" aria-label="搜索课程" />
        </div>
        <button class="view-btn" :title="viewMode === 'grid' ? '切换为列表' : '切换为网格'" :aria-label="viewMode === 'grid' ? '切换为列表' : '切换为网格'" @click="viewMode = viewMode === 'grid' ? 'list' : 'grid'">
          {{ viewMode === 'grid' ? '☰' : '▦' }}
        </button>
      </div>
    </div>

    <section v-if="recent.length && !keyword" class="recent">
      <div class="recent-head">
        <h2 class="recent-title">最近学习</h2>
      </div>
      <div class="recent-grid">
        <RouterLink
          v-for="r in recent"
          :key="r.section"
          :to="{ path: route.path, query: { course: r.course, section: r.section } }"
          class="recent-card"
        >
          <span class="recent-course">{{ r.courseTitle }}</span>
          <span class="recent-sec serif">{{ r.title }}</span>
          <span class="recent-time">{{ timeAgo(r.ts) }} · 继续 →</span>
        </RouterLink>
      </div>
    </section>

    <div v-if="!visibleGroups.length" class="shelf-empty">
      没有找到「{{ keyword }}」相关的课程，换个关键词试试。
    </div>

    <section v-for="g in visibleGroups" :key="g.name" class="group">
      <div class="group-head">
        <h2 class="group-name">{{ g.name }}</h2>
        <span class="group-count">{{ g.courses.length }} 门</span>
      </div>

      <div class="book-grid" :class="viewMode">
        <RouterLink v-for="c in g.courses" :key="c.slug" :to="firstLink(c)" class="book-card">
          <div class="book-cover">
            <BookCover :course="c" />
          </div>
          <div class="book-info">
            <div class="book-title serif">{{ c.title }}</div>
            <div v-if="c.subtitle" class="book-sub">{{ c.subtitle }}</div>
            <div class="book-meta">
              <span>{{ courseSections(c).length }} 节</span>
              <span class="dot">·</span>
              <span>已读 {{ readCount(c) }} / {{ courseSections(c).length }}</span>
              <span class="book-progress"><span :style="{ width: Math.round((readCount(c) / Math.max(1, courseSections(c).length)) * 100) + '%' }"></span></span>
            </div>
          </div>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ============ 书架 ============ */
.shelf {
  padding-top: 30px;
}
.shelf-bar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--line);
  margin-bottom: 6px;
}
.lib-tabs {
  display: flex;
  gap: 26px;
}
.lib-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 2px 13px;
  margin-bottom: -1px;
  font-size: 14.5px;
  color: #687386;
  border-bottom: 2px solid transparent;
  transition: color 0.2s ease;
}
.lib-tab svg {
  width: 16px;
  height: 16px;
}
.lib-tab:hover {
  color: var(--ink);
}
.lib-tab.active {
  color: var(--ink);
  font-weight: 600;
  border-bottom-color: var(--ink);
}
.shelf-tools {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 8px;
}
.search {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.86);
  color: var(--muted);
  transition: border-color 0.2s ease, background 0.2s ease;
}
.search:focus-within {
  border-color: #aab5c8;
  background: #fff;
}
.search input {
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 13.5px;
  color: var(--text);
  width: 190px;
  padding: 0;
}
.view-btn {
  width: 34px;
  height: 34px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.86);
  color: var(--ink-2);
  font-size: 14px;
  cursor: pointer;
  line-height: 1;
  transition: border-color 0.2s ease, background 0.2s ease;
}
.view-btn:hover {
  border-color: #b9c2d1;
  background: #fff;
}

.recent {
  margin: 22px 0 2px;
}
.recent-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 10px;
}
.recent-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: #4f5b6e;
}
.recent-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.recent-card {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid var(--line-soft);
  border-radius: 6px;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
}
.recent-card:hover {
  background: #fff;
  border-color: #b9c2d1;
  transform: translateY(-2px);
}
.recent-course {
  font-size: 11.5px;
  color: var(--accent);
  letter-spacing: 0.03em;
}
.recent-sec {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
  line-height: 1.45;
}
.recent-time {
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--muted);
}

.group {
  margin-top: 32px;
}
.group-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 16px;
}
.group-name {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--ink);
  letter-spacing: 0.01em;
}
.group-count {
  font-size: 12px;
  color: var(--muted);
}

.book-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 32px 28px;
}
.book-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 0;
  transition: transform 0.24s ease;
}
.book-card:hover {
  transform: translateY(-4px);
}
.book-cover {
  transition: transform 0.24s ease;
}
.book-card:hover .book-cover {
  transform: scale(1.012);
}
.book-info {
  padding: 0 3px;
}
.book-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.35;
}
.book-sub {
  margin-top: 3px;
  font-size: 12.5px;
  line-height: 1.55;
  color: #5a6373;
}
.book-meta {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 7px;
  font-size: 12px;
  color: var(--muted);
}
.book-progress {
  flex: 1;
  min-width: 20px;
  height: 2px;
  margin-left: 4px;
  background: var(--line-soft);
  border-radius: 2px;
  overflow: hidden;
}
.book-progress span {
  display: block;
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
}

.book-grid.list {
  grid-template-columns: 1fr;
  gap: 10px;
}
.book-grid.list .book-card {
  flex-direction: row;
  align-items: center;
  gap: 16px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid var(--line-soft);
  border-radius: 6px;
  transition: border-color 0.2s ease, background 0.2s ease;
}
.book-grid.list .book-card:hover {
  transform: none;
  background: #fff;
  border-color: #b9c2d1;
}
.book-grid.list .book-cover {
  width: 52px;
  flex-shrink: 0;
}
.book-grid.list .book-cover :deep(.book) {
  padding: 5px 4px 4px 9px;
}
.book-grid.list .book-cover :deep(.book-spine) {
  width: 5px;
}
.book-grid.list .book-cover :deep(.book-top),
.book-grid.list .book-cover :deep(.book-en) {
  display: none;
}
.book-grid.list .book-info {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  padding: 0;
}
.book-grid.list .book-title {
  min-width: 150px;
}
.book-grid.list .book-sub {
  flex: 1;
  min-width: 140px;
  margin-top: 0;
}
.book-grid.list .book-meta {
  margin-top: 0;
  min-width: 190px;
}

.shelf-empty {
  padding: 60px 0;
  text-align: center;
  color: var(--muted);
  font-size: 14.5px;
}
/* ============ 阅读页 ============ */
.reader {
  display: grid;
  grid-template-columns: 248px minmax(0, 1fr);
  gap: 36px;
  align-items: start;
  padding-top: 26px;
}
.reader-side {
  position: sticky;
  top: 84px;
  max-height: calc(100vh - 104px);
  overflow-y: auto;
  padding-right: 6px;
}
.back-link {
  display: inline-block;
  font-size: 13px;
  color: var(--muted);
  margin-bottom: 14px;
  white-space: nowrap;
  flex-shrink: 0;
}
.back-link:hover {
  color: var(--ink);
}
.side-course {
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 12px;
}
.side-course-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.35;
}
.side-course-meta {
  margin-top: 4px;
  font-size: 12px;
  color: var(--muted);
}
.toc-chapter {
  margin-bottom: 12px;
}
.toc-chapter-title {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--muted);
  letter-spacing: 0.02em;
  margin-bottom: 4px;
}
.toc-link {
  display: flex;
  align-items: baseline;
  gap: 6px;
  padding: 5px 8px 5px 10px;
  margin-left: -10px;
  border-left: 2px solid transparent;
  font-size: 13.5px;
  color: #3f4859;
  line-height: 1.5;
  border-radius: 0 3px 3px 0;
}
.toc-link:hover {
  background: rgba(31, 49, 89, 0.05);
  color: var(--ink);
}
.toc-link.active {
  color: var(--ink);
  font-weight: 600;
  background: rgba(31, 49, 89, 0.06);
  border-left-color: var(--accent);
}
.toc-link-num {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--muted);
  min-width: 30px;
}
.toc-link-title {
  flex: 1;
  min-width: 0;
}
.toc-check {
  color: #2f7a5a;
  font-size: 12px;
  font-weight: 700;
}

.reader-main {
  min-width: 0;
}
.reader-topbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.mobile-back {
  display: none;
  margin: 0;
}
.crumb {
  font-size: 13px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.crumb .sep {
  margin: 0 7px;
  color: #c3c9d4;
}
.crumb-cur {
  color: var(--ink-2);
}

.toc-mobile {
  display: none;
  margin-bottom: 12px;
  border: 1px solid var(--line);
  border-radius: 4px;
  background: #fff;
}
.toc-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  border: 0;
  background: transparent;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  cursor: pointer;
}
.toc-mobile-body {
  padding: 4px 14px 12px;
  border-top: 1px solid var(--line-soft);
}
.toc-mobile-ch-title {
  font-size: 12px;
  color: var(--muted);
  margin: 10px 0 4px;
}
.toc-mobile-link {
  display: block;
  padding: 5px 0;
  font-size: 14px;
  color: #3f4859;
}
.toc-mobile-link.active {
  color: var(--accent);
  font-weight: 600;
}

.paper {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 40px 44px 44px;
  min-height: 420px;
}
.paper-empty {
  padding: 40px 0;
  text-align: center;
  color: var(--muted);
}
.paper-empty-title {
  font-size: 24px;
  color: var(--ink);
  font-weight: 700;
  margin-bottom: 10px;
}

.pager {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-top: 20px;
}
.pager-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 18px;
  border: 1px solid var(--line);
  border-radius: 4px;
  background: #fff;
  transition: border-color 0.2s ease;
}
.pager-card:hover {
  border-color: #b9c2d1;
}
.pager-card.next {
  text-align: right;
  align-items: flex-end;
}
.pager-card.disabled {
  color: var(--muted);
  background: transparent;
  border-style: dashed;
  font-size: 13px;
  justify-content: center;
}
.pager-kicker {
  font-size: 12px;
  color: var(--muted);
}
.pager-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--ink);
}

.reader-float {
  display: none;
}
@media (min-width: 1320px) {
  .reader-float {
    position: fixed;
    right: 18px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    gap: 10px;
    z-index: 20;
  }
  .float-btn {
    width: 38px;
    height: 38px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 50%;
    color: var(--ink);
    font-size: 16px;
    box-shadow: 0 6px 16px -8px rgba(22, 35, 63, 0.35);
  }
  .float-btn:hover {
    border-color: var(--accent);
    color: var(--accent);
  }
  .float-btn.disabled {
    color: #c3c9d4;
    box-shadow: none;
  }
}

@media (max-width: 1000px) {
  .reader {
    grid-template-columns: 1fr;
    gap: 0;
  }
  .reader-side {
    display: none;
  }
  .toc-mobile {
    display: block;
  }
  .mobile-back {
    display: inline-block;
    margin: 0;
  }
  .book-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 760px) {
  .shelf {
    padding-top: 16px;
  }
  .recent-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .recent {
    margin-top: 16px;
  }
  .recent-card {
    padding: 9px 11px;
  }
  .shelf-bar {
    gap: 8px;
  }
  .lib-tabs {
    gap: 18px;
  }
  .lib-tab {
    padding: 2px 0 11px;
    font-size: 14px;
  }
  .shelf-tools {
    padding-bottom: 6px;
  }
  .search {
    padding: 6px 9px;
  }
  .search input {
    width: 104px;
  }
  .view-btn {
    width: 32px;
    height: 32px;
  }
  .group {
    margin-top: 26px;
  }
  .group-head {
    margin-bottom: 12px;
  }
  .book-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 22px 14px;
  }
  .book-card {
    gap: 8px;
  }
  .book-info {
    padding: 0 2px;
  }
  .book-title {
    font-size: 15.5px;
  }
  .book-sub {
    display: none;
  }
  .book-progress {
    display: none;
  }
  .book-grid.list .book-cover {
    width: 38px;
  }
  .book-grid.list .book-card {
    padding: 8px 10px;
  }
  .book-grid.list .book-title {
    min-width: 0;
  }
  .book-grid.list .book-meta {
    min-width: 0;
  }
  .paper {
    padding: 22px 18px 26px;
  }
  .pager {
    grid-template-columns: 1fr;
  }
  .pager-card.disabled {
    display: none;
  }
}
</style>