<script setup>
import { ref } from 'vue'

const KEY = 'nongxue.community.v1'

const SEED = [
  {
    id: 'seed-1',
    author: '农学22 · 阿禾',
    letter: '禾',
    tag: '笔记',
    text: '把遗传学 9:3:3:1 的几种变形整理到一起了：先看总数是不是 16，再按 12:3:1、9:7、9:3:4、15:1 对号入座，基本能一眼认出。',
    link: { label: '遗传学 1.2 自由组合定律', to: '/knowledge?course=genetics&section=gen-1-2' },
    likes: 14,
    liked: false,
    time: '2 天前'
  },
  {
    id: 'seed-2',
    author: '水产21 · 小林',
    letter: '林',
    tag: '提问',
    text: '植物生理学 2.1 里「光饱和点之后净光合速率不再上升」这里的「不再上升」是不是只看净光合？表观量子效率那题我老是算反，有人一起对一下吗？',
    link: { label: '植物生理学 2.1 光响应曲线', to: '/knowledge?course=plant-physiology&section=pp-2-1' },
    likes: 6,
    liked: false,
    time: '3 天前'
  },
  {
    id: 'seed-3',
    author: '土肥23 · 老周',
    letter: '周',
    tag: '分享',
    text: '土壤质地三角图那个交互挺好用，考试前多拉几下，砂土、壤土、黏土几个区的边界就记住了，比盯纸质图快。',
    link: { label: '土壤肥料学 1.1 质地分类', to: '/knowledge?course=soil-fertilizer&section=soil-1-1' },
    likes: 9,
    liked: false,
    time: '4 天前'
  }
]

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const arr = JSON.parse(raw)
      if (Array.isArray(arr) && arr.length) {
        // 过滤掉被改坏的旧数据，避免渲染时读 p.link.to / p.likes 崩掉
        const clean = arr.filter((p) => p && typeof p === 'object' && typeof p.id === 'string' && typeof p.author === 'string' && typeof p.text === 'string' && typeof p.time === 'string')
          .map((p) => ({
            ...p,
            likes: Number.isFinite(p.likes) ? p.likes : 0,
            liked: !!p.liked,
            replies: Array.isArray(p.replies) ? p.replies.filter((r) => r && typeof r.author === 'string' && typeof r.text === 'string') : [],
            link: p.link && typeof p.link === 'object' && typeof p.link.to === 'string' && typeof p.link.label === 'string' ? p.link : null
          }))
        if (clean.length) return clean
      }
    }
  } catch {}
  return SEED.map((p) => ({ ...p }))
}

const posts = ref(load())
const draft = ref('')
const notice = ref('')

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(posts.value))
  } catch {}
}

function submit() {
  const text = draft.value.trim()
  if (!text) return
  posts.value.unshift({
    id: 'p-' + Date.now(),
    author: '我',
    letter: '耕',
    tag: '提问',
    text,
    link: null,
    likes: 0,
    liked: false,
    time: '刚刚'
  })
  draft.value = ''
  notice.value = '已发布到本地（仅本机可见）'
  save()
  setTimeout(() => {
    notice.value = ''
  }, 2500)
}

function like(id) {
  const p = posts.value.find((x) => x.id === id)
  if (!p) return
  p.liked = !p.liked
  p.likes += p.liked ? 1 : -1
  save()
}
</script>

<template>
  <div class="community page-frame">
    <header class="cm-head">
      <div class="eyebrow">学习社区</div>
      <h1 class="cm-title serif">把卡住的地方摆出来，一起对一对</h1>
      <p class="cm-sub">演示版社区：帖子与点赞只保存在这台设备的浏览器里，用于展示版式与互动流程。</p>
    </header>

    <div class="cm-grid">
      <section class="feed">
        <div class="composer">
          <div class="composer-avatar serif">耕</div>
          <div class="composer-main">
            <textarea
              v-model="draft"
              rows="3"
              maxlength="300"
              placeholder="说说你在复习哪一节、卡在哪一步…"
            ></textarea>
            <div class="composer-foot">
              <span class="composer-count">{{ draft.length }} / 300</span>
              <span v-if="notice" class="composer-notice">{{ notice }}</span>
              <button class="btn-dark" :disabled="!draft.trim()" @click="submit">发布</button>
            </div>
          </div>
        </div>

        <article v-for="p in posts" :key="p.id" class="post">
          <div class="post-avatar serif">{{ p.letter }}</div>
          <div class="post-main">
            <div class="post-meta">
              <span class="post-author">{{ p.author }}</span>
              <span class="post-tag">{{ p.tag }}</span>
              <span class="post-time">{{ p.time }}</span>
            </div>
            <p class="post-text">{{ p.text }}</p>
            <RouterLink v-if="p.link" :to="p.link.to" class="post-link">相关讲义：{{ p.link.label }} →</RouterLink>
            <div class="post-actions">
              <button class="like-btn" :class="{ on: p.liked }" @click="like(p.id)">
                {{ p.liked ? '♥' : '♡' }} {{ p.likes }}
              </button>
            </div>
          </div>
        </article>
      </section>

      <aside class="cm-side">
        <div class="side-card">
          <h3 class="side-title serif">社区公约</h3>
          <ul class="side-list">
            <li>提问带上课程和小节号，别人更好接。</li>
            <li>分享笔记注明来源章节，方便回查。</li>
            <li>不发布广告和无关内容。</li>
          </ul>
        </div>
        <div class="side-card">
          <h3 class="side-title serif">去哪提问更高效</h3>
          <p class="side-desc">复习卡壳先用 AI 伴学定位到小节，读完还卡再发帖。</p>
          <RouterLink to="/ai" class="side-go">去 AI 伴学 →</RouterLink>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.community {
  padding-top: 36px;
}
.cm-head {
  margin-bottom: 24px;
}
.cm-title {
  margin: 8px 0 10px;
  font-size: 36px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.3;
}
.cm-sub {
  margin: 0;
  font-size: 14.5px;
  color: #5a6373;
}
.cm-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 24px;
  align-items: start;
}
.composer {
  display: flex;
  gap: 12px;
  padding: 18px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  margin-bottom: 16px;
}
.composer-avatar,
.post-avatar {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--navy);
  color: #f3efe4;
  font-size: 15px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.composer-main {
  flex: 1;
  min-width: 0;
}
.composer textarea {
  width: 100%;
  border: 1px solid var(--line);
  border-radius: 3px;
  padding: 10px 12px;
  font-family: inherit;
  font-size: 14.5px;
  line-height: 1.7;
  color: var(--text);
  resize: vertical;
  outline: none;
  background: #fbfcfd;
}
.composer textarea:focus {
  border-color: #aab5c8;
  background: #fff;
}
.composer-foot {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 10px;
}
.composer-count {
  font-size: 12px;
  color: var(--muted);
}
.composer-notice {
  font-size: 12.5px;
  color: #2f7a5a;
}
.composer-foot .btn-dark {
  margin-left: auto;
  padding: 6px 20px;
}
.composer-foot .btn-dark:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.post {
  display: flex;
  gap: 12px;
  padding: 18px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  margin-bottom: 12px;
}
.post-main {
  flex: 1;
  min-width: 0;
}
.post-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}
.post-author {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
}
.post-tag {
  font-size: 11.5px;
  color: var(--accent);
  background: #fdf6ee;
  border: 1px solid #ebcfae;
  border-radius: 3px;
  padding: 0 6px;
}
.post-time {
  font-size: 12px;
  color: var(--muted);
}
.post-text {
  margin: 0 0 8px;
  font-size: 14.5px;
  line-height: 1.85;
  color: #2a3038;
  white-space: pre-wrap;
  word-break: break-word;
}
.post-link {
  display: inline-block;
  font-size: 13px;
  color: var(--navy);
  background: #f5f7fa;
  border: 1px solid var(--line-soft);
  border-radius: 3px;
  padding: 4px 10px;
  margin-bottom: 8px;
}
.post-link:hover {
  border-color: var(--accent);
  color: var(--accent);
}
.post-actions {
  display: flex;
  gap: 8px;
}
.like-btn {
  background: none;
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 2px 12px;
  font-size: 12.5px;
  color: var(--muted);
  cursor: pointer;
}
.like-btn.on {
  color: var(--accent);
  border-color: var(--accent);
  background: #fdf6ee;
}
.cm-side {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.side-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 18px;
}
.side-title {
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 700;
  color: var(--ink);
}
.side-list {
  margin: 0;
  padding-left: 18px;
  font-size: 13.5px;
  line-height: 1.85;
  color: #4a5364;
}
.side-desc {
  margin: 0 0 10px;
  font-size: 13.5px;
  line-height: 1.75;
  color: #5a6373;
}
.side-go {
  font-size: 13px;
  color: var(--accent);
  font-weight: 600;
}
@media (max-width: 960px) {
  .cm-grid {
    grid-template-columns: 1fr;
  }
  .cm-side {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 760px) {
  .community {
    padding-top: 22px;
  }
  .cm-title {
    font-size: 26px;
  }
  .cm-side {
    grid-template-columns: 1fr;
  }
}
</style>