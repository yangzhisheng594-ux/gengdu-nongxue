<script setup>
import { computed } from 'vue'
import { COURSES, flattenCourse } from '../data/catalog'

const stats = computed(() => ({
  courses: COURSES.knowledge.length,
  sections: COURSES.knowledge.reduce((n, c) => n + flattenCourse('knowledge', c).items.length, 0),
  models: 49
}))

const specimens = [
  {
    name: '鲤',
    latin: 'Cyprinus carpio',
    kind: '鱼类',
    img: './home/spec-koi.webp',
    w: 1100,
    h: 612,
    alt: '鲤 3D 标本模型',
    to: { path: '/knowledge', query: { course: 'model-atlas', section: 'fish-1-1' } },
    bg: '#ece4d7'
  },
  {
    name: '绵羊',
    latin: 'Ovis aries',
    kind: '畜禽',
    img: './home/spec-sheep.webp',
    w: 1100,
    h: 780,
    alt: '绵羊 3D 标本模型',
    to: { path: '/knowledge', query: { course: 'model-atlas', section: 'sheep-3-1' } },
    bg: '#e9e7e0'
  },
  {
    name: '植物细胞',
    latin: 'Plant cell',
    kind: '细胞',
    img: './home/spec-cell.webp',
    w: 1017,
    h: 800,
    alt: '植物细胞 3D 标本模型',
    to: { path: '/knowledge', query: { course: 'model-atlas', section: 'cell-2-3' } },
    bg: '#e6ebe1'
  },
  {
    name: 'DNA',
    latin: 'Double helix',
    kind: '分子',
    img: './home/spec-dna.webp',
    w: 203,
    h: 800,
    alt: 'DNA 双螺旋 3D 标本模型',
    to: { path: '/knowledge', query: { course: 'model-atlas', section: 'microbes-2-9' } },
    bg: '#e8e7e5'
  }
]

const features = [
  {
    kicker: 'KNOWLEDGE',
    chip: '交互讲义',
    title: '一页讲义，模型可转',
    desc: '把鱼类、畜禽、作物、细胞与分子做成写实 3D 标本，直接嵌进讲义：点序号看结构，拖动看形态。',
    to: '/knowledge',
    cta: '进入知识库',
    img: './home/reader-model.webp',
    alt: '耕读农学交互讲义中的鱼类 3D 模型',
    tone: 'light',
    reverse: false,
    points: ['3D 写实模型', '定义定理成体系', '例题带完整推导']
  },
  {
    kicker: 'CRAMMING',
    chip: '考前速览',
    title: '一章一页，只看重点',
    desc: '把一章压成一页：先给判读三步，再列通法与易错点。考前十分钟翻一遍，进考场不慌。',
    to: '/cramming',
    cta: '进入考前速览',
    img: './home/cramming.webp',
    alt: '耕读农学考前速览页面',
    tone: 'light',
    reverse: true,
    points: ['三步判读', '通法 + 易错点', '一页一章']
  },
  {
    kicker: 'EXERCISES',
    chip: '题型专题',
    title: '按题型练，先补前置',
    desc: '一类题型一页：先链到前置知识，再给通法和配套练习。哪一步卡住，就点回哪一节。',
    to: '/exercises',
    cta: '进入习题库',
    img: './home/exercise.webp',
    alt: '耕读农学题集题型专题页面',
    tone: 'light',
    reverse: false,
    points: ['分层专题', '前置知识直达', '配套练习']
  },
  {
    kicker: 'AI TUTOR',
    chip: 'AI 伴学',
    title: '带着问题来，落到小节去',
    desc: `本地全文检索 ${stats.value.sections} 节讲义：回答只摘原文，每一条都能一键跳回出处；不联网，也不编造。`,
    to: '/ai',
    cta: '体验 AI 伴学',
    img: './home/ai.webp',
    alt: '耕读农学 AI 伴学对话与出处',
    tone: 'dark',
    reverse: true,
    points: ['原文摘录', '出处直达', '离线可用']
  },
  {
    kicker: 'EXAM BUILDER',
    chip: '智能组卷',
    title: '选好范围，一键成卷',
    desc: '从讲义例题里按范围随机抽题，题量自定，答案随时展开。做完当场对答案，每次生成都不一样。',
    to: '/exam',
    cta: '打开智能组卷',
    img: './home/exam.webp',
    alt: '耕读农学智能组卷生成的试卷与答案',
    tone: 'dark',
    reverse: false,
    points: ['范围 / 题量自定', '答案随时展开', '每次都不一样']
  }
]

function scrollToFeatures() {
  document.getElementById('features')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="home">
    <!-- 首屏：标本陈列 × 编辑排版，单焦点 -->
    <section class="hero">
      <div class="page-frame hero-inner">
        <div class="hero-copy">
          <div class="hero-eyebrow">
            <span class="eyebrow-code">ATLAS / 01</span>
            <span class="eyebrow-line"></span>
            <span>华中农业大学 · 农学课程复习站</span>
          </div>

          <h1 class="hero-title serif">耕读<span class="hero-accent">农学</span></h1>
          <p class="hero-sub serif"><em>is all you need.</em></p>

          <p class="hero-lead">写实 3D 标本，嵌进每一节<br />可读、可练、可检索的农科讲义。</p>

          <div class="hero-actions">
            <RouterLink to="/knowledge" class="hero-cta">
              <span>进入知识库</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </RouterLink>
            <RouterLink to="/ai" class="hero-ghost">试问 AI 伴学 <span aria-hidden="true">→</span></RouterLink>
          </div>

          <div class="hero-stats" aria-label="站点数据">
            <span class="stat"><b>{{ stats.courses }}</b><i>门课程</i></span>
            <span class="stat"><b>{{ stats.sections }}</b><i>节讲义</i></span>
            <span class="stat"><b>{{ stats.models }}</b><i>件 3D 标本</i></span>
          </div>
        </div>

        <div class="hero-rule" aria-hidden="true"></div>

        <div class="hero-gallery" aria-label="农科 3D 标本">
          <div class="gallery-head" aria-hidden="true">
            <span class="gallery-plate">图版 01—04</span>
            <span class="gallery-line"></span>
            <span class="gallery-en">SPECIMEN PLATES</span>
          </div>
          <div class="specimen-grid">
            <RouterLink
              v-for="(s, i) in specimens"
              :key="s.name"
              :to="s.to"
              class="specimen"
            >
              <span class="specimen-no">{{ String(i + 1).padStart(2, '0') }}</span>
              <span class="specimen-kind">{{ s.kind }}</span>
              <span class="specimen-stage">
                <img :src="s.img" :alt="s.alt" :width="s.w" :height="s.h" decoding="async" />
              </span>
              <span class="specimen-meta">
                <b class="serif">{{ s.name }}</b>
                <em>{{ s.latin }}</em>
              </span>
            </RouterLink>
          </div>
        </div>
      </div>

      <div class="page-frame hero-foot">
        <a class="hero-scroll" href="#features" @click.prevent="scrollToFeatures">
          <span>探索产品功能</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6" /></svg>
        </a>
        <span class="hero-foot-tags">3D 模型 · 交互讲义 · 考前速览 · 智能组卷</span>
      </div>
    </section>

    <!-- 产品功能：一段一个焦点，图文交替 -->
    <div id="features" class="features">
      <section
        v-for="f in features"
        :key="f.kicker"
        class="feature"
        :class="[f.tone, { reverse: f.reverse }]"
      >
        <div class="feature-inner">
          <div class="feature-copy">
            <div class="kicker-row">
              <span class="kicker">{{ f.kicker }}</span>
              <span class="kicker-cn">{{ f.chip }}</span>
            </div>
            <h2 class="feature-title serif">{{ f.title }}</h2>
            <p class="feature-desc">{{ f.desc }}</p>
            <RouterLink :to="f.to" class="feature-cta">
              {{ f.cta }}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </RouterLink>
          </div>

          <div class="feature-visual">
            <div class="shot-frame">
              <img :src="f.img" :alt="f.alt" loading="lazy" decoding="async" width="1200" height="825" />
            </div>
          </div>
        </div>

        <div class="feature-points">
          <div v-for="(p, pi) in f.points" :key="p" class="point">
            <span class="point-num">{{ String(pi + 1).padStart(2, '0') }}</span>
            <span class="point-label">{{ p }}</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.home {
  overflow: hidden;
}

/* ---------- 首屏：标本图录 ---------- */
.hero {
  position: relative;
  background-color: var(--bg);
  background-image:
    linear-gradient(to right, rgba(18, 32, 58, 0.03) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(18, 32, 58, 0.03) 1px, transparent 1px);
  background-size: 56px 56px;
  background-position: center top;
  border-bottom: 1px solid rgba(18, 32, 58, 0.1);
  overflow: hidden;
}
.hero-inner {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 0.93fr) 1px minmax(0, 1.07fr);
  gap: clamp(24px, 3.2vw, 48px);
  align-items: center;
  padding-top: 54px;
  padding-bottom: 34px;
}
.hero-rule {
  position: relative;
  align-self: stretch;
  width: 1px;
  margin: 28px 0;
  background: rgba(18, 32, 58, 0.14);
}
.hero-rule::before,
.hero-rule::after {
  content: '';
  position: absolute;
  left: -3px;
  width: 7px;
  height: 1px;
  background: rgba(18, 32, 58, 0.34);
}
.hero-rule::before { top: 0; }
.hero-rule::after { bottom: 0; }

.hero-eyebrow {
  display: flex;
  align-items: center;
  gap: 11px;
  font-size: 11.5px;
  letter-spacing: 0.1em;
  color: #726d61;
}
.eyebrow-code {
  font-family: ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--accent);
}
.eyebrow-line {
  width: 26px;
  height: 1px;
  background: rgba(18, 32, 58, 0.28);
}
.hero-title {
  margin: 22px 0 0;
  font-size: clamp(60px, 7.4vw, 94px);
  font-weight: 700;
  line-height: 1.02;
  letter-spacing: -0.025em;
  color: #101c30;
}
.hero-accent {
  color: inherit;
}
.hero-sub {
  margin: 8px 0 0;
  font-size: clamp(27px, 3.3vw, 43px);
  font-weight: 400;
  line-height: 1.15;
  letter-spacing: -0.01em;
  color: #303a4c;
}
.hero-sub em {
  font-style: italic;
}
.hero-lead {
  max-width: 460px;
  margin: 22px 0 0;
  font-size: 15.5px;
  line-height: 1.85;
  color: #566074;
}
.hero-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px 24px;
  margin-top: 28px;
}
.hero-cta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 13px 24px;
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: #fbf8f2;
  background: #101c30;
  border-radius: 2px;
  transition: background 0.22s ease, transform 0.22s ease;
}
.hero-cta svg {
  width: 16px;
  height: 16px;
  transition: transform 0.22s ease;
}
.hero-cta:hover {
  background: #1b2a44;
  transform: translateY(-1px);
}
.hero-cta:hover svg {
  transform: translateX(3px);
}
.hero-ghost {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
  font-size: 14px;
  color: #3f4a5c;
  border-bottom: 1px solid rgba(63, 74, 92, 0.35);
  transition: color 0.2s ease, border-color 0.2s ease;
}
.hero-ghost span {
  transition: transform 0.2s ease;
}
.hero-ghost:hover {
  color: var(--accent);
  border-color: var(--accent);
}
.hero-ghost:hover span {
  transform: translateX(3px);
}
.hero-stats {
  display: flex;
  align-items: baseline;
  gap: 20px;
  margin-top: 36px;
  color: #736f64;
}
.stat {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  white-space: nowrap;
}
.stat b {
  font-family: ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.03em;
  color: #16233f;
  line-height: 1;
}
.stat i {
  font-style: normal;
  font-size: 11px;
  letter-spacing: 0.08em;
}
.stat + .stat {
  padding-left: 20px;
  border-left: 1px solid rgba(18, 32, 58, 0.16);
}

.hero-gallery {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}
.gallery-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 2px;
  font-family: ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 10px;
  letter-spacing: 0.1em;
  line-height: 1.4;
  color: #857f72;
}
.gallery-plate {
  flex-shrink: 0;
  font-weight: 600;
  color: var(--accent);
}
.gallery-line {
  flex: 1;
  min-width: 16px;
  height: 1px;
  background: rgba(18, 32, 58, 0.16);
}
.gallery-en {
  flex-shrink: 0;
  letter-spacing: 0.13em;
}
.specimen-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  align-items: stretch;
}
.specimen {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fcfbf7;
  border: 1px solid rgba(18, 32, 58, 0.16);
  border-radius: 2px;
  transition: transform 0.3s ease, border-color 0.3s ease, background 0.3s ease;
}
.specimen:hover {
  transform: translateY(-2px);
  border-color: rgba(18, 32, 58, 0.44);
  background: #ffffff;
}
.specimen-no {
  position: absolute;
  top: 11px;
  left: 13px;
  z-index: 2;
  font-family: ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--accent);
}
.specimen-kind {
  position: absolute;
  top: 11px;
  right: 13px;
  z-index: 2;
  font-size: 10px;
  letter-spacing: 0.14em;
  color: rgba(18, 32, 58, 0.5);
}
.specimen-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 4 / 3;
  min-height: 0;
  padding: 26px 18px 16px;
  overflow: hidden;
  background-image:
    linear-gradient(to right, rgba(18, 32, 58, 0.024) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(18, 32, 58, 0.024) 1px, transparent 1px);
  background-size: 22px 22px;
}
.specimen-stage::after {
  content: '';
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: 7px;
  height: 5px;
  border-bottom: 1px solid rgba(18, 32, 58, 0.22);
  background: repeating-linear-gradient(90deg, rgba(18, 32, 58, 0.26) 0 1px, transparent 1px 11px);
  opacity: 0.55;
  pointer-events: none;
}
.specimen-stage img {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: contain;
  object-position: center;
  filter: drop-shadow(0 10px 12px rgba(18, 32, 58, 0.16));
  transition: transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
}
/* DNA 竖长：裁成局部特写，撑满画面 */
.specimen:nth-child(4) .specimen-stage img {
  object-fit: cover;
}
.specimen:hover .specimen-stage img {
  transform: scale(1.035);
}
.specimen-meta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px 11px;
  border-top: 1px solid rgba(18, 32, 58, 0.12);
  background: rgba(255, 253, 248, 0.6);
}
.specimen-meta b {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #152238;
  white-space: nowrap;
}
.specimen-meta em {
  font-family: Georgia, "Times New Roman", serif;
  font-style: italic;
  font-size: 11px;
  color: #746e62;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hero-foot {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 13px;
  padding-bottom: 15px;
  border-top: 1px solid rgba(18, 32, 58, 0.12);
}
.hero-scroll {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
  letter-spacing: 0.14em;
  color: #5e605f;
  transition: color 0.2s ease;
}
.hero-scroll:hover {
  color: var(--ink);
}
.hero-scroll svg {
  width: 14px;
  height: 14px;
  animation: nudge 2.4s ease-in-out infinite;
}
.hero-foot-tags {
  font-size: 11px;
  letter-spacing: 0.12em;
  color: #8a8071;
}
@keyframes nudge {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(3px); }
}
@media (prefers-reduced-motion: reduce) {
  .hero-scroll svg { animation: none; }
  .specimen, .specimen-stage img { transition: none; }
}

/* ---------- 功能段 ---------- */
.feature {
  padding: 88px 0 74px;
}
.feature.dark {
  color: #e8edf5;
  background-color: #0d1a30;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
  background-size: 48px 48px;
  background-position: -1px -1px;
}
.feature-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40px;
  display: grid;
  grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.12fr);
  gap: clamp(40px, 6vw, 84px);
  align-items: center;
}
.feature.reverse .feature-copy {
  order: 2;
}
.feature.reverse .feature-visual {
  order: 1;
}
.kicker-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.kicker {
  font-family: ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--accent);
}
.kicker-cn {
  font-size: 11.5px;
  letter-spacing: 0.06em;
  color: #817b70;
}
.kicker-cn::before {
  content: '/';
  margin-right: 10px;
  color: rgba(18, 32, 58, 0.25);
}
.feature.dark .kicker {
  color: #dd9a56;
}
.feature.dark .kicker-cn {
  color: #8fa0bd;
}
.feature.dark .kicker-cn::before {
  color: rgba(255, 255, 255, 0.22);
}
.feature-title {
  margin: 18px 0 16px;
  font-size: clamp(30px, 3.3vw, 43px);
  font-weight: 700;
  line-height: 1.22;
  letter-spacing: -0.015em;
  color: var(--ink);
}
.feature.dark .feature-title {
  color: #f5f8fd;
}
.feature-desc {
  max-width: 430px;
  margin: 0 0 28px;
  font-size: 15px;
  line-height: 1.95;
  color: #566073;
}
.feature.dark .feature-desc {
  color: #b7c4d8;
}
.feature-cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 20px;
  font-size: 14px;
  font-weight: 600;
  color: #fbf8f2;
  background: var(--ink);
  border-radius: 2px;
  transition: background 0.2s ease, transform 0.2s ease;
}
.feature-cta svg {
  width: 15px;
  height: 15px;
  transition: transform 0.2s ease;
}
.feature-cta:hover {
  background: #0b1424;
  color: #fbf8f2;
}
.feature-cta:hover svg {
  transform: translateX(3px);
}
.feature.dark .feature-cta {
  background: #f4f1ea;
  color: #0d1a30;
}
.feature.dark .feature-cta:hover {
  background: #ffffff;
  color: #0d1a30;
}
.feature-visual {
  position: relative;
  min-width: 0;
}
.shot-frame {
  border: 1px solid rgba(18, 32, 58, 0.16);
  border-radius: 2px;
  background: #fff;
  overflow: hidden;
  outline: 1px solid rgba(18, 32, 58, 0.07);
  outline-offset: 5px;
  box-shadow: 0 16px 36px -30px rgba(18, 32, 58, 0.35);
}
.feature.dark .shot-frame {
  border-color: rgba(255, 255, 255, 0.16);
  background: #131f36;
  outline-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 20px 42px -32px rgba(0, 0, 0, 0.55);
}
.shot-frame img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 11;
  object-fit: cover;
  object-position: top center;
}

.feature-points {
  max-width: 1200px;
  margin: 44px auto 0;
  padding: 26px 40px 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid rgba(18, 32, 58, 0.16);
}
.point {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 0 24px;
  min-width: 0;
  border-left: 1px solid rgba(18, 32, 58, 0.12);
}
.point:first-child {
  padding-left: 0;
  border-left: 0;
}
.point-num {
  flex-shrink: 0;
  font-family: ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--accent);
}
.point-label {
  font-size: 14px;
  color: #3a4558;
  letter-spacing: 0.01em;
}
.feature.dark .feature-points {
  border-top-color: rgba(255, 255, 255, 0.15);
}
.feature.dark .point {
  border-left-color: rgba(255, 255, 255, 0.13);
}
.feature.dark .point-num {
  color: #dd9a56;
}
.feature.dark .point-label {
  color: #d6dfee;
}

/* ---------- 响应式 ---------- */
@media (max-width: 1080px) {
  .hero-inner {
    gap: 28px;
  }
  .hero-stats {
    gap: 16px;
  }
  .stat + .stat {
    padding-left: 16px;
  }
  .feature-inner {
    gap: 48px;
  }
}
@media (max-width: 860px) {
  .hero-inner {
    grid-template-columns: 1fr;
    gap: 32px;
    padding-top: 42px;
    padding-bottom: 28px;
  }
  .hero-rule {
    display: none;
  }
  .hero-copy {
    text-align: center;
  }
  .hero-eyebrow,
  .hero-actions,
  .hero-stats {
    justify-content: center;
  }
  .hero-lead {
    margin-left: auto;
    margin-right: auto;
  }
  .hero-gallery {
    max-width: 560px;
    width: 100%;
    margin: 0 auto;
  }
  .gallery-head {
    justify-content: center;
  }
  .gallery-line {
    flex: 0 0 40px;
  }
  .hero-foot {
    padding-bottom: 16px;
  }
  .feature {
    padding: 60px 0 52px;
  }
  .feature-inner {
    grid-template-columns: 1fr;
    gap: 32px;
    padding: 0 22px;
  }
  .feature.reverse .feature-copy,
  .feature.reverse .feature-visual {
    order: 0;
  }
  .feature-desc {
    max-width: none;
    margin-bottom: 22px;
    font-size: 14.5px;
  }
  .feature-points {
    margin-top: 30px;
    padding: 12px 22px 0;
    grid-template-columns: 1fr;
  }
  .point {
    padding: 12px 0;
    border-left: 0;
    border-top: 1px solid rgba(18, 32, 58, 0.09);
  }
  .point:first-child {
    border-top: 0;
  }
  .feature.dark .point {
    border-left: 0;
    border-top-color: rgba(255, 255, 255, 0.12);
  }
  .feature.dark .point:first-child {
    border-top: 0;
  }
  .feature.dark {
    background-size: 40px 40px;
  }
}
@media (max-width: 560px) {
  .hero-title {
    font-size: 56px;
    margin-top: 18px;
  }
  .hero-sub {
    font-size: 26px;
  }
  .hero-lead {
    margin-top: 18px;
    font-size: 14.5px;
    line-height: 1.8;
  }
  .hero-actions {
    margin-top: 24px;
    gap: 14px 20px;
  }
  .hero-cta {
    padding: 12px 20px;
  }
  .hero-stats {
    margin-top: 30px;
    gap: 14px;
  }
  .stat b {
    font-size: 20px;
  }
  .stat + .stat {
    padding-left: 14px;
  }
  .hero-gallery {
    gap: 10px;
  }
  .specimen-grid {
    gap: 10px;
  }
  .specimen-stage {
    padding: 22px 12px 14px;
  }
  .specimen-stage::after {
    left: 12px;
    right: 12px;
    bottom: 6px;
  }
  .specimen-meta {
    padding: 8px 10px 9px;
  }
  .specimen-meta b {
    font-size: 15px;
  }
  .specimen-meta em {
    font-size: 10px;
  }
  .specimen-no,
  .specimen-kind {
    top: 8px;
    font-size: 9.5px;
  }
  .specimen-no {
    left: 10px;
  }
  .specimen-kind {
    right: 10px;
  }
  .hero-foot {
    justify-content: center;
    padding-bottom: 16px;
  }
  .hero-foot-tags {
    display: none;
  }
  .feature-title {
    font-size: 28px;
  }
}
@media (max-width: 380px) {
  .specimen-meta em {
    display: none;
  }
  .hero-stats {
    gap: 10px;
  }
  .stat + .stat {
    padding-left: 10px;
  }
  .stat i {
    font-size: 10.5px;
  }
}
</style>