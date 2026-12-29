<script setup>
import { computed } from 'vue'
import HeroArt from '../components/HeroArt.vue'
import { COURSES, flattenCourse } from '../data/catalog'

const stats = computed(() => ({
  courses: COURSES.knowledge.length,
  sections: COURSES.knowledge.reduce((n, c) => n + flattenCourse('knowledge', c).items.length, 0)
}))

const topPlates = [
  { motif: 'fish', bg: 'linear-gradient(135deg, #eef4fa 0%, #f9fbfd 100%)' },
  { motif: 'leaf', bg: 'linear-gradient(135deg, #f1f7ef 0%, #fbfcf8 100%)' },
  { motif: 'lightCurve', bg: 'linear-gradient(135deg, #fbf7f0 0%, #fffdf9 100%)' }
]
const bottomPlates = [
  { motif: 'punnett', bg: 'linear-gradient(135deg, #f2f4fb 0%, #fcfdff 100%)' },
  { motif: 'triangle', bg: 'linear-gradient(135deg, #faf4ea 0%, #fffdf8 100%)' },
  { motif: 'rice', bg: 'linear-gradient(135deg, #f0f7f0 0%, #fbfdf9 100%)' }
]

const features = [
  {
    kicker: 'KNOWLEDGE',
    chip: '交互讲义',
    title: '一页讲义，模型可转',
    desc: '农科模型馆把鱼类、畜禽、作物、细胞与分子做成写实 3D 模型，直接嵌进讲义：点序号看结构，拖动看形态，切视角看清剖切面。',
    to: '/knowledge',
    cta: '进入知识库',
    img: './home/reader-model.webp',
    alt: '耕读农学交互讲义中的鱼类 3D 模型',
    float: '3D 模型 · 可旋转标注',
    tone: 'light',
    reverse: false,
    points: [
      { icon: ['M12 3 20 7.5v9L12 21 4 16.5v-9L12 3Z', 'M4 7.5 12 12l8-4.5M12 12v9'], label: '3D 写实模型' },
      { icon: ['M12 3 3 8l9 5 9-5-9-5Z', 'M3 13l9 5 9-5M3 17l9 5 9-5'], label: '定义定理成体系' },
      { icon: ['M4 20h4L19 9l-4-4L4 16v4Z', 'M13.5 6.5l4 4'], label: '例题带完整推导' }
    ]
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
    float: '考前十分钟',
    tone: 'light',
    reverse: true,
    points: [
      { icon: ['M13 2 4 14h7l-1 8 9-12h-7l1-8Z'], label: '三步判读' },
      { icon: ['M4 12l5 5L20 6'], label: '通法 + 易错点' },
      { icon: ['M6 3h9l4 4v14H6V3Z', 'M15 3v4h4M9 12h7M9 16h7'], label: '一页一章' }
    ]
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
    float: '例练成对',
    tone: 'light',
    reverse: false,
    points: [
      { icon: ['M12 3 3 8l9 5 9-5-9-5Z', 'M3 13l9 5 9-5'], label: '分层专题' },
      { icon: ['M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1', 'M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1'], label: '前置知识直达' },
      { icon: ['M4 20h4L19 9l-4-4L4 16v4Z', 'M13.5 6.5l4 4'], label: '配套练习' }
    ]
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
    float: '原文摘录 · 出处直达',
    tone: 'dark',
    reverse: true,
    points: [
      { icon: ['M4 5h16v11H9l-5 4V5Z', 'M8 9h8M8 12h5'], label: '原文摘录' },
      { icon: ['M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1', 'M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1'], label: '出处直达' },
      { icon: ['M13 2 4 14h7l-1 8 9-12h-7l1-8Z'], label: '离线可用' }
    ]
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
    float: '一键成卷',
    tone: 'dark',
    reverse: false,
    points: [
      { icon: ['M4 7h10M18 7h2M4 17h2M10 17h10', 'M14 4v6M8 14v6'], label: '范围 / 题量自定' },
      { icon: ['M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z'], label: '答案随时展开' },
      { icon: ['M20 11a8 8 0 0 0-14-4L4 9M4 5v4h4M4 13a8 8 0 0 0 14 4l2-2M20 19v-4h-4'], label: '每次都不一样' }
    ]
  }
]

function scrollToFeatures() {
  document.getElementById('features')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="home">
    <!-- 首屏：六幅线稿 + 一句宣言，单焦点 -->
    <section class="hero">
      <div class="page-frame hero-inner">
        <div class="hero-plates">
          <div v-for="(p, i) in topPlates" :key="'t' + i" class="plate" :style="{ background: p.bg }">
            <HeroArt :motif="p.motif" />
          </div>
        </div>

        <div class="hero-center">
          <h1 class="hero-tagline serif">耕读<span class="hero-accent">农学</span> is all you need</h1>
          <a class="hero-scroll" href="#features" @click.prevent="scrollToFeatures">
            <span>探索产品功能</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6" /></svg>
          </a>
        </div>

        <div class="hero-plates">
          <div v-for="(p, i) in bottomPlates" :key="'b' + i" class="plate" :style="{ background: p.bg }">
            <HeroArt :motif="p.motif" />
          </div>
        </div>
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
              <span class="chip">{{ f.chip }}</span>
            </div>
            <h2 class="feature-title">{{ f.title }}</h2>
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
            <span class="float-tag"><i></i>{{ f.float }}</span>
          </div>
        </div>

        <div class="feature-points">
          <div v-for="p in f.points" :key="p.label" class="point">
            <span class="point-icon">
              <svg v-for="(d, di) in p.icon" :key="di" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="d" /></svg>
            </span>
            <span class="point-label">{{ p.label }}</span>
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

/* ---------- 首屏 ---------- */
.hero {
  position: relative;
}
.hero-inner {
  padding-top: 42px;
  padding-bottom: 22px;
  text-align: center;
}
.hero-plates {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}
.plate {
  aspect-ratio: 16 / 10;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #dce2ea;
  border-radius: 8px;
  box-shadow: 0 1px 0 rgba(15, 26, 48, 0.03), 0 12px 30px -24px rgba(15, 26, 48, 0.28);
  overflow: hidden;
  transition: transform 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
}
.plate:hover {
  transform: translateY(-3px);
  border-color: #b9c5d6;
  box-shadow: 0 1px 0 rgba(15, 26, 48, 0.03), 0 22px 42px -26px rgba(15, 26, 48, 0.34);
}
.hero-center {
  padding: 34px 0 36px;
}
.hero-tagline {
  margin: 0;
  font-size: clamp(34px, 5vw, 68px);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.015em;
  color: #111820;
}
.hero-accent {
  color: var(--accent);
}
.hero-scroll {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 26px;
  font-size: 13.5px;
  letter-spacing: 0.03em;
  color: #4f5b6e;
  transition: color 0.2s ease;
}
.hero-scroll:hover {
  color: var(--ink);
}
.hero-scroll svg {
  width: 15px;
  height: 15px;
  animation: nudge 2.4s ease-in-out infinite;
}
@keyframes nudge {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(3px); }
}
@media (prefers-reduced-motion: reduce) {
  .hero-scroll svg { animation: none; }
  .plate { transition: none; }
}

/* ---------- 功能段 ---------- */
.feature {
  padding: 84px 0 72px;
}
.feature.dark {
  margin-top: 12px;
  color: #e8edf5;
  background-color: #0d1a30;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
  background-size: 56px 56px;
  background-position: -1px -1px;
}
.feature + .feature.dark {
  margin-top: 0;
}
.feature.dark:first-of-type {
  margin-top: 0;
}
.feature-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40px;
  display: grid;
  grid-template-columns: minmax(0, 0.86fr) minmax(0, 1.14fr);
  gap: 72px;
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
  gap: 12px;
  flex-wrap: wrap;
}
.kicker {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: #6c7789;
}
.chip {
  display: inline-block;
  padding: 3px 9px;
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--accent);
  background: #fdf4ea;
  border: 1px solid #efd4b6;
  border-radius: 4px;
}
.feature.dark .kicker {
  color: #8fa0bd;
}
.feature.dark .chip {
  color: #ffc37a;
  background: rgba(200, 117, 31, 0.16);
  border-color: rgba(255, 190, 110, 0.32);
}
.feature-title {
  margin: 18px 0 16px;
  font-size: clamp(30px, 3.6vw, 46px);
  font-weight: 800;
  line-height: 1.18;
  letter-spacing: -0.02em;
  color: var(--ink);
}
.feature.dark .feature-title {
  color: #f4f7fc;
}
.feature-desc {
  margin: 0 0 28px;
  font-size: 15.5px;
  line-height: 1.9;
  color: #4e5a6d;
}
.feature.dark .feature-desc {
  color: #b9c6da;
}
.feature-cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 13px 24px;
  font-size: 14.5px;
  font-weight: 600;
  color: #fff;
  background: var(--ink);
  border-radius: 6px;
  transition: background 0.2s ease, transform 0.2s ease;
}
.feature-cta svg {
  width: 16px;
  height: 16px;
  transition: transform 0.2s ease;
}
.feature-cta:hover {
  background: #000;
  color: #fff;
}
.feature-cta:hover svg {
  transform: translateX(3px);
}
.feature.dark .feature-cta {
  background: #f4f7fc;
  color: #0d1a30;
}
.feature.dark .feature-cta:hover {
  background: #fff;
  color: #0d1a30;
}

.feature-visual {
  position: relative;
  min-width: 0;
}
.shot-frame {
  border: 1px solid #dde3ec;
  border-radius: 12px;
  background: #fff;
  overflow: hidden;
  box-shadow: 0 30px 70px -32px rgba(15, 26, 48, 0.38), 0 2px 6px rgba(15, 26, 48, 0.04);
}
.feature.dark .shot-frame {
  border-color: rgba(255, 255, 255, 0.14);
  background: #131f36;
  box-shadow: 0 34px 80px -30px rgba(0, 0, 0, 0.65);
}
.shot-frame img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 11;
  object-fit: cover;
  object-position: top center;
}
.float-tag {
  position: absolute;
  left: -14px;
  bottom: 24px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink);
  background: #fff;
  border: 1px solid #dde3ec;
  border-radius: 999px;
  box-shadow: 0 10px 26px -12px rgba(15, 26, 48, 0.35);
}
.float-tag i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
}
.feature.reverse .float-tag {
  left: auto;
  right: -14px;
}
.feature.dark .float-tag {
  color: #eef3fb;
  background: #16243e;
  border-color: rgba(255, 255, 255, 0.16);
  box-shadow: 0 12px 28px -12px rgba(0, 0, 0, 0.6);
}

.feature-points {
  max-width: 1200px;
  margin: 44px auto 0;
  padding: 28px 40px 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
  border-top: 1px solid rgba(15, 26, 48, 0.09);
}
.feature.dark .feature-points {
  border-top-color: rgba(255, 255, 255, 0.12);
}
.point {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.point-icon {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--ink);
  background: #fff;
  border: 1px solid #dce2ea;
  border-radius: 9px;
  box-shadow: 0 1px 0 rgba(15, 26, 48, 0.03);
}
.point-icon svg {
  width: 19px;
  height: 19px;
}
.point-label {
  font-size: 14.5px;
  color: #344052;
}
.feature.dark .point-icon {
  color: #ffc37a;
  background: #15233c;
  border-color: rgba(255, 255, 255, 0.14);
  box-shadow: none;
}
.feature.dark .point-label {
  color: #dbe4f3;
}

/* ---------- 响应式 ---------- */
@media (max-width: 1000px) {
  .feature-inner {
    gap: 44px;
  }
  .feature-points {
    gap: 16px;
  }
}
@media (max-width: 820px) {
  .hero-inner {
    padding-top: 26px;
  }
  .hero-plates {
    gap: 12px;
  }
  .plate {
    border-radius: 6px;
  }
  .hero-center {
    padding: 26px 0 28px;
  }
  .hero-scroll {
    margin-top: 18px;
  }
  .feature {
    padding: 56px 0 48px;
  }
  .feature-inner {
    grid-template-columns: 1fr;
    gap: 30px;
    padding: 0 22px;
  }
  .feature.reverse .feature-copy,
  .feature.reverse .feature-visual {
    order: 0;
  }
  .feature-title {
    margin: 12px 0 12px;
    font-size: 30px;
  }
  .feature-desc {
    margin-bottom: 22px;
    font-size: 14.5px;
  }
  .float-tag,
  .feature.reverse .float-tag {
    left: 14px;
    right: auto;
    bottom: 14px;
    padding: 6px 12px;
    font-size: 12px;
  }
  .feature-points {
    margin-top: 30px;
    padding: 22px 22px 0;
    grid-template-columns: 1fr;
    gap: 16px;
  }
  .feature.dark {
    background-size: 40px 40px;
  }
}
@media (max-width: 520px) {
  .hero-tagline {
    font-size: 31px;
  }
  .hero-scroll {
    font-size: 12.5px;
  }
  .feature-cta {
    padding: 12px 20px;
  }
}
</style>