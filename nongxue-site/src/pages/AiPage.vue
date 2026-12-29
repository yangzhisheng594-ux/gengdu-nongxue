<script setup>
import { nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { COURSES, flattenCourse } from '../data/catalog'
import { getRaw } from '../content'

const router = useRouter()

// —— 构建本地检索索引（把讲义模板转成纯文本段落）——
// 检索时统一去空白/标点并小写：让“9:3:3:1”与“9 : 3 : 3 : 1”、atp 与 ATP 能互相命中
function norm(s) {
  return String(s).toLowerCase().replace(/[\s\p{P}\p{S}]/gu, '')
}

const index = []
for (const c of COURSES.knowledge) {
  for (const s of flattenCourse('knowledge', c).items) {
    const raw = getRaw(s.slug)
    if (!raw) continue
    const plain = raw
      .split('\n')
      .filter((l) => !/^\s*(src|scene|note|h)\s*[:：]/.test(l))
      .map((l) => {
        if (l.startsWith('@interactive')) return ''
        return l.startsWith('@') ? l.replace(/^@\w+\s*/, '').replace(/\|/g, ' ') : l
      })
      .join('\n')
      .replace(/\*\*/g, '')
      .replace(/`/g, '')
      .replace(/\$/g, '')
      // 去掉 LaTeX 命令和花括号：否则 \qquad、\frac 之类的宏会污染检索词与摘录
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/[{}]/g, ' ')
    const paras = plain.split(/\n{2,}/).map((p) => p.replace(/\s+/g, ' ').trim()).filter((p) => p.length > 8)
    index.push({
      slug: s.slug,
      course: c.slug,
      courseTitle: c.title,
      num: s.num,
      secTitle: s.title,
      to: `/knowledge?course=${c.slug}&section=${s.slug}`,
      paras,
      nparas: paras.map(norm)
    })
  }
}

function terms(q) {
  const clean = norm(q)
  if (clean.length === 1) return [clean]
  const set = new Set()
  for (let i = 0; i < clean.length - 1; i++) set.add(clean.slice(i, i + 2))
  return [...set]
}

function search(q) {
  const ts = terms(q)
  if (!ts.length) return []
  // 纯数字二元词（如 9:3:3:1 里的 33、31）容易误撞 3.3.1 这类编号：混合查询须至少命中一个非数字词
  const textTs = ts.filter((t) => !/^\d+$/.test(t))
  const scored = []
  for (const doc of index) {
    let titleScore = 0
    const title = norm(doc.courseTitle + doc.secTitle)
    for (const t of ts) if (title.includes(t)) titleScore += 3
    const titleHasText = textTs.some((t) => title.includes(t))
    let best = { score: 0, text: '' }
    // 多词查询至少命中 2 个二元词才算段落相关：单个偶然相同的二元词（如 \qquad 里的 qq）不应算命中
    const need = ts.length > 1 ? 2 : 1
    for (let pi = 0; pi < doc.nparas.length; pi++) {
      const p = doc.nparas[pi]
      if (textTs.length && !textTs.some((t) => p.includes(t))) continue
      let sc = 0
      for (const t of ts) if (p.includes(t)) sc += 1
      if (sc >= need && sc > best.score) best = { score: sc, text: doc.paras[pi] }
    }
    const total = titleScore + best.score
    // 仅标题命中时，需要标题命中至少两个二元词（或单词查询）；含中文/字母词时还须目标题真的含这类词
    const titleOnlyOk = textTs.length
      ? (ts.length === 1 ? titleHasText : titleScore >= 6 && titleHasText)
      : (titleScore >= 6 || (ts.length === 1 && titleScore > 0))
    if (total > 0 && (best.score > 0 || titleOnlyOk)) scored.push({ doc, total, excerpt: best.text || doc.paras[0] || '' })
  }
  scored.sort((a, b) => b.total - a.total)
  return scored.slice(0, 2)
}

function clip(text, q, max = 110) {
  const ts = terms(q)
  const hay = text.toLowerCase()
  let at = -1
  for (const t of ts) {
    const i = hay.indexOf(t)
    if (i > -1 && (at === -1 || i < at)) at = i
  }
  let start = Math.max(0, at - 24)
  let out = text.slice(start, start + max)
  if (start > 0) out = '…' + out
  if (start + max < text.length) out += '…'
  return out
}

const messages = ref([
  {
    role: 'ai',
    text: `你好，我是耕读农学的本地伴学助手。把复习里卡住的问题发给我，我会在 ${COURSES.knowledge.length} 门课的讲义里找最相关的段落，并给出可以直接跳转的小节。`,
    links: []
  }
])
const input = ref('')
const chatRef = ref(null)

const chips = ['水势由哪几部分组成？', '光补偿点怎么判读？', '9:3:3:1 的变形怎么认？', '酸性土怎么改良？']

async function ask(q) {
  const question = (q || input.value).trim()
  if (!question) return
  messages.value.push({ role: 'user', text: question })
  input.value = ''
  const hits = search(question)
  if (hits.length) {
    const lines = hits.map((h, i) => `${i + 1}. ${h.doc.courseTitle} · ${h.doc.num} ${h.doc.secTitle}\n${clip(h.excerpt, question)}`)
    messages.value.push({
      role: 'ai',
      text: '在这些小节里找到了相关内容：\n\n' + lines.join('\n\n'),
      links: hits.map((h) => ({ label: `${h.doc.courseTitle} · ${h.doc.num} ${h.doc.secTitle}`, to: h.doc.to }))
    })
  } else {
    const picks = [index[0], index.find((d) => d.slug === 'gen-1-2'), index.find((d) => d.slug === 'soil-2-1')].filter(Boolean)
    messages.value.push({
      role: 'ai',
      text: `没有在现有讲义里找到和「${question}」直接对应的段落。可以换个更具体的说法（带上名词，比如"水势""交换值"），或者从下面这几节开始看：`,
      links: picks.map((d) => ({ label: `${d.courseTitle} · ${d.num} ${d.secTitle}`, to: d.to }))
    })
  }
  await nextTick()
  if (chatRef.value) chatRef.value.scrollTop = chatRef.value.scrollHeight
}

function go(to) {
  router.push(to)
}
</script>

<template>
  <div class="ai-page page-frame">
    <div class="ai-wrap">
      <header class="ai-head">
        <div class="eyebrow">AI 伴学 · 本地检索版</div>
        <h1 class="ai-title serif">卡住的地方，<br class="m-only" />先定位到该看哪一节</h1>
        <p class="ai-sub">
          不调用云端大模型：助手在 {{ index.length }} 节讲义里做本地全文检索，回答只摘原文并给出处，点一下就能回到对应小节。
        </p>
      </header>

      <section class="chat">
        <div ref="chatRef" class="chat-body">
          <div v-for="(m, i) in messages" :key="i" class="msg" :class="m.role">
            <div v-if="m.role === 'ai'" class="msg-avatar serif">耕</div>
            <div class="msg-bubble">
              <div class="msg-text">{{ m.text }}</div>
              <div v-if="m.links && m.links.length" class="msg-links">
                <button v-for="l in m.links" :key="l.to" class="msg-link" @click="go(l.to)">{{ l.label }} →</button>
              </div>
            </div>
          </div>
        </div>

        <div class="chat-chips">
          <button v-for="c in chips" :key="c" class="chip" @click="ask(c)">{{ c }}</button>
        </div>

        <form class="chat-input" @submit.prevent="ask()">
          <input v-model="input" type="text" placeholder="输入你的问题，例如：水势的组成" aria-label="提问输入框" />
          <button type="submit" class="btn-dark">提问</button>
        </form>
        <p class="chat-note">本地检索演示：回答由本站讲义原文摘录拼接，不联网、不生成新内容。</p>
      </section>

      <nav class="ai-links" aria-label="相关工具">
        <RouterLink to="/exam" class="ai-link">需要刷题？去智能组卷 →</RouterLink>
        <RouterLink to="/profile" class="ai-link">看我的收藏 →</RouterLink>
        <RouterLink to="/knowledge" class="ai-link">回知识库按目录读 →</RouterLink>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.ai-page {
  padding-top: 34px;
}
.ai-wrap {
  max-width: 860px;
  margin: 0 auto;
}
.ai-head {
  margin-bottom: 22px;
  text-align: center;
}
.ai-title {
  margin: 8px 0 10px;
  font-size: 32px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.3;
}
.m-only { display: none; }
.ai-sub {
  margin: 0 auto;
  max-width: 760px;
  font-size: 14px;
  line-height: 1.85;
  color: #5a6373;
}
.chat {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 8px;
  box-shadow: 0 24px 60px -42px rgba(15, 26, 48, 0.35);
  display: flex;
  flex-direction: column;
  min-height: 380px;
}
.chat-body {
  flex: 1;
  padding: 22px 22px 8px;
  max-height: 430px;
  overflow-y: auto;
}
.msg {
  display: flex;
  gap: 10px;
  margin-bottom: 18px;
}
.msg.user {
  justify-content: flex-end;
}
.msg-avatar {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--navy);
  color: #f3efe4;
  font-size: 14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.msg-bubble {
  max-width: 82%;
  padding: 11px 15px;
  border-radius: 8px;
  font-size: 14.5px;
  line-height: 1.8;
}
.msg.ai .msg-bubble {
  background: #f5f7fa;
  border: 1px solid var(--line-soft);
  color: #2a3038;
}
.msg.user .msg-bubble {
  background: var(--navy);
  color: #f2f4f8;
}
.msg-text {
  white-space: pre-wrap;
  word-break: break-word;
}
.msg-links {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
}
.msg-link {
  text-align: left;
  padding: 6px 10px;
  background: #fff;
  border: 1px solid #d5dbe6;
  border-radius: 4px;
  font-size: 13px;
  color: var(--navy);
  cursor: pointer;
}
.msg-link:hover {
  border-color: var(--accent);
  color: var(--accent);
}
.chat-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 22px 4px;
  border-top: 1px solid var(--line-soft);
}
.chip {
  padding: 4px 12px;
  font-size: 12.5px;
  color: #46506a;
  background: #f5f7fa;
  border: 1px solid var(--line-soft);
  border-radius: 999px;
  cursor: pointer;
}
.chip:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: #fdf6ee;
}
.chat-input {
  display: flex;
  gap: 10px;
  padding: 12px 22px 6px;
}
.chat-input input {
  flex: 1;
  min-width: 0;
  padding: 9px 12px;
  border: 1px solid var(--line);
  border-radius: 4px;
  font-size: 14.5px;
  outline: none;
  font-family: inherit;
  color: var(--text);
  background: #fbfcfd;
}
.chat-input input:focus {
  border-color: #aab5c8;
  background: #fff;
}
.chat-note {
  margin: 0;
  padding: 4px 22px 14px;
  font-size: 12px;
  color: var(--muted);
}
.ai-links {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px 24px;
  margin-top: 22px;
  font-size: 13px;
  color: #5a6373;
}
.ai-link:hover {
  color: var(--accent);
}
@media (max-width: 760px) {
  .ai-page {
    padding-top: 22px;
  }
  .ai-title {
    font-size: 25px;
  }
  .m-only { display: inline; }
  .chat {
    min-height: 400px;
  }
  .chat-body {
    padding: 16px 14px 4px;
    max-height: 360px;
  }
  .chat-chips,
  .chat-input {
    padding-left: 14px;
    padding-right: 14px;
  }
  .msg-bubble {
    max-width: 88%;
    font-size: 14px;
  }
  .ai-links {
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
}
</style>