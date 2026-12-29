<script setup>
import { computed, ref, watch } from 'vue'
import { COURSES, flattenCourse } from '../data/catalog'
import { getRaw } from '../content'
import { parseTemplate } from '../lib/parser'
import { renderBody, splitSolution } from '../lib/tex'

// —— 题库：把各节讲义里的 @problem + @solution 抽出来 ——
function collectBank() {
  const bank = []
  for (const lib of ['knowledge', 'exercise']) {
    for (const c of COURSES[lib]) {
      for (const s of flattenCourse(lib, c).items) {
        const raw = getRaw(s.slug)
        if (!raw) continue
        const blocks = parseTemplate(raw)
        let cur = null
        for (let i = 0; i < blocks.length; i++) {
          const b = blocks[i]
          if (b.type === 'problem') {
            if (cur) bank.push(cur)
            cur = {
              key: `${s.slug}#p${i}`,
              lib,
              course: c.slug,
              courseTitle: c.title,
              num: s.num,
              secTitle: s.title,
              sectionSlug: s.slug,
              problem: b,
              solution: null
            }
          } else if (b.type === 'solution' && cur) {
            cur.solution = b
            bank.push(cur)
            cur = null
          }
        }
        if (cur) bank.push(cur)
      }
    }
  }
  return bank
}

const bank = collectBank()

const scopes = computed(() => {
  const map = new Map()
  for (const it of bank) {
    if (!map.has(it.course)) map.set(it.course, { slug: it.course, title: it.courseTitle, n: 0 })
    map.get(it.course).n++
  }
  return [{ slug: 'all', title: `全部课程（${bank.length} 道）`, n: bank.length }, ...map.values().map((m) => ({ ...m, title: `${m.title}（${m.n} 道）` }))]
})

const scope = ref('all')
const count = ref(10)
const paper = ref([])
const shown = ref({})
const generatedAt = ref('')
const paperRef = ref(null)

const pool = computed(() => (scope.value === 'all' ? bank : bank.filter((it) => it.course === scope.value)))
const maxCount = computed(() => pool.value.length)
const countOptions = computed(() => {
  const opts = [5, 10, 15].filter((n) => n < maxCount.value)
  if (maxCount.value > 0) opts.push(maxCount.value)
  return opts
})
watch(maxCount, (m) => {
  const valid = [5, 10, 15].filter((n) => n < m).concat(m > 0 ? [m] : [])
  if (valid.length && !valid.includes(count.value)) {
    const lower = valid.filter((n) => n <= count.value)
    count.value = lower.length ? Math.max(...lower) : valid[0]
  }
})

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function generate() {
  const n = Math.min(count.value, pool.value.length)
  paper.value = shuffle(pool.value).slice(0, n)
  shown.value = {}
  generatedAt.value = new Date().toLocaleString('zh-CN', { hour12: false })
  setTimeout(() => {
    if (paperRef.value) paperRef.value.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, 30)
}

function toggle(key) {
  shown.value = { ...shown.value, [key]: !shown.value[key] }
}
function showAll() {
  const next = {}
  for (const it of paper.value) next[it.key] = true
  shown.value = next
}
function hideAll() {
  shown.value = {}
}

function body(text) {
  return renderBody(text)
}
function rows(text) {
  return splitSolution(text)
}
function solutionHtml(sol) {
  // 若没有 思路/推导/结论 标签，整段交给 renderBody
  if (!sol) return ''
  const rs = splitSolution(sol.text)
  if (rs.length === 1 && !rs[0].label) return renderBody(sol.text)
  return rs.map((r) => `<p><strong>${r.label || ''}</strong></p>` + renderBody(r.text)).join('\n')
}
</script>

<template>
  <div class="exam-page page-frame">
    <header class="exam-head">
      <div class="eyebrow">智能组卷</div>
      <h1 class="exam-title serif">从讲义例题里抽一套卷子，做完当场对答案</h1>
      <p class="exam-sub">题库来自本站讲义与习题专题里的例题，共 {{ bank.length }} 道。选题范围与题量自己定，答案随时展开。</p>
    </header>

    <section class="exam-config">
      <label class="field">
        <span class="field-label">范围</span>
        <select v-model="scope" class="field-input">
          <option v-for="s in scopes" :key="s.slug" :value="s.slug">{{ s.title }}</option>
        </select>
      </label>
      <label class="field field-narrow">
        <span class="field-label">题量</span>
        <select v-model.number="count" class="field-input">
          <option v-for="n in countOptions" :key="n" :value="n">{{ n === maxCount ? '全部（' + maxCount + ' 题）' : n + ' 题' }}</option>
        </select>
      </label>
      <button class="btn-dark exam-go" @click="generate">生成试卷</button>
    </section>

    <section v-if="paper.length" ref="paperRef" class="paper-sheet">
      <div class="sheet-head">
        <div>
          <h2 class="sheet-title serif">耕读农学 · 模拟练习卷</h2>
          <p class="sheet-meta">共 {{ paper.length }} 题 · 生成于 {{ generatedAt }}</p>
        </div>
        <div class="sheet-actions">
          <button class="btn-ghost" @click="showAll">显示全部答案</button>
          <button class="btn-ghost" @click="hideAll">隐藏全部答案</button>
        </div>
      </div>

      <div v-for="(it, idx) in paper" :key="it.key" class="q">
        <div class="q-head">
          <span class="q-no serif">{{ idx + 1 }}</span>
          <span class="q-source">{{ it.courseTitle }} · {{ it.num }} {{ it.secTitle }}</span>
          <span v-if="it.problem.category" class="tpl-chip">{{ it.problem.category }}</span>
          <span v-if="it.problem.level" class="tpl-chip level">{{ it.problem.level }}</span>
          <span v-if="it.problem.tag" class="tpl-chip tag">{{ it.problem.tag }}</span>
        </div>
        <div v-if="it.problem.text" class="q-body" v-html="body(it.problem.text)"></div>
        <div v-else class="q-body q-body-missing">题干缺失，请回讲义查看本节例题。</div>
        <div class="q-actions">
          <button class="btn-ghost q-btn" @click="toggle(it.key)">{{ shown[it.key] ? '收起答案' : '查看答案' }}</button>
          <RouterLink
            class="q-link"
            :to="{ path: it.lib === 'exercise' ? '/exercises' : '/knowledge', query: { course: it.course, section: it.sectionSlug } }"
          >回讲义看这一节 →</RouterLink>
        </div>
        <div v-if="shown[it.key]" class="q-solution">
          <div class="q-solution-title">{{ it.solution ? it.solution.title : '参考答案' }}</div>
          <div v-if="it.solution" class="tpl-text q-solution-body" v-html="solutionHtml(it.solution)"></div>
          <div v-else class="q-solution-body">本节例题暂未附答案，回讲义查看完整推导。</div>
        </div>
      </div>
    </section>

    <section v-else class="exam-empty">
      <p>选好范围和题量，点「生成试卷」即可。</p>
      <p class="exam-empty-sub">题目会按讲义原顺序随机打乱，每次生成的卷子都不一样。</p>
    </section>
  </div>
</template>

<style scoped>
.exam-page {
  padding-top: 36px;
}
.exam-head {
  margin-bottom: 24px;
}
.exam-title {
  margin: 8px 0 10px;
  font-size: 36px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.3;
}
.exam-sub {
  margin: 0;
  font-size: 14.5px;
  color: #5a6373;
}
.exam-config {
  display: flex;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
  padding: 18px 20px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 200px;
}
.field-narrow {
  min-width: 140px;
}
.field-label {
  font-size: 12.5px;
  color: var(--muted);
}
.field-input {
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 3px;
  font-size: 14px;
  font-family: inherit;
  color: var(--text);
  background: #fff;
}
.exam-go {
  margin-left: auto;
  padding: 9px 26px;
  font-size: 14.5px;
}

.paper-sheet {
  margin-top: 22px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  padding: 30px 34px 34px;
  scroll-margin-top: 84px;
}
.sheet-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 18px;
  border-bottom: 2px solid var(--ink);
  margin-bottom: 6px;
}
.sheet-title {
  margin: 0 0 4px;
  font-size: 26px;
  font-weight: 700;
  color: var(--ink);
}
.sheet-meta {
  margin: 0;
  font-size: 12.5px;
  color: var(--muted);
}
.sheet-actions {
  display: flex;
  gap: 8px;
}
.sheet-actions .btn-ghost {
  padding: 6px 12px;
  font-size: 13px;
}
.q {
  padding: 22px 0 18px;
  border-bottom: 1px dashed var(--line);
}
.q:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}
.q-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}
.q-no {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--navy);
  color: #f3efe4;
  font-size: 14px;
  font-weight: 700;
}
.q-source {
  font-size: 12.5px;
  color: var(--muted);
}
.q-body {
  font-size: 15.5px;
  line-height: 1.95;
  color: #232830;
  padding-left: 34px;
}
.q-body p {
  margin: 0 0 8px;
}
.q-body ul {
  margin: 4px 0 8px;
  padding-left: 20px;
}
.q-body table {
  border-collapse: collapse;
}
.q-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-left: 34px;
  margin-top: 10px;
}
.q-btn {
  padding: 4px 12px;
  font-size: 13px;
}
.q-link {
  font-size: 12.5px;
  color: var(--muted);
}
.q-link:hover {
  color: var(--accent);
}
.q-solution {
  margin: 14px 0 0 34px;
  padding: 14px 18px;
  background: #f7f9fc;
  border-left: 3px solid #c9d3e4;
  border-radius: 0 4px 4px 0;
}
.q-solution-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--navy);
  margin-bottom: 6px;
}
.q-solution-body {
  font-size: 14.5px;
  line-height: 1.9;
  color: #2a3038;
}
.q-solution-body p {
  margin: 0 0 6px;
}

.exam-empty {
  margin-top: 22px;
  padding: 64px 20px;
  text-align: center;
  color: var(--muted);
  border: 1px dashed var(--line);
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.5);
}
.exam-empty p {
  margin: 0 0 6px;
}
.exam-empty-sub {
  font-size: 13px;
}
@media (max-width: 760px) {
  .exam-page {
    padding-top: 22px;
  }
  .exam-title {
    font-size: 26px;
  }
  .exam-go {
    margin-left: 0;
    width: 100%;
  }
  .field {
    flex: 1;
    min-width: 130px;
  }
  .paper-sheet {
    padding: 20px 16px 22px;
  }
  .q-body,
  .q-actions {
    padding-left: 0;
  }
  .q-solution {
    margin-left: 0;
  }
}
</style>