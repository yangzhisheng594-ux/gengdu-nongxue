<script setup>
import { computed } from 'vue'
import { COURSES, GROUPS } from '../data/catalog'
import BookCover from '../components/BookCover.vue'

const knowledge = computed(() => COURSES.knowledge)
const stats = computed(() => {
  const ks = COURSES.knowledge.reduce((n, c) => n + c.chapters.reduce((m, ch) => m + ch.sections.length, 0), 0)
  const es = COURSES.exercise.reduce((n, c) => n + c.exercises.reduce((m, ex) => m + ex.groups.reduce((k, g) => k + g.sections.length, 0), 0), 0)
  const cs = COURSES.cramming.reduce((n, c) => n + c.cramming.reduce((m, ch) => m + ch.sections.length, 0), 0)
  return { courses: COURSES.knowledge.length, sections: ks, exercises: es, cramming: cs }
})

const stacks = [
  COURSES.knowledge.find((c) => c.slug === 'plant-physiology'),
  COURSES.knowledge.find((c) => c.slug === 'genetics'),
  COURSES.knowledge.find((c) => c.slug === 'soil-fertilizer')
]

const libraries = [
  {
    to: '/knowledge',
    no: '01',
    name: '讲义 · 知识库',
    desc: '按课程—章—节编排的复习讲义，定义、定理与例题混排。',
    meta: computed(() => `${stats.value.courses} 门课 · ${stats.value.sections} 节`)
  },
  {
    to: '/exercises',
    no: '02',
    name: '题集 · 习题库',
    desc: '一类题型一页：先给前置知识链接，再给方法与配套练习。',
    meta: computed(() => `${COURSES.exercise.length} 门课 · ${stats.value.exercises} 节`)
  },
  {
    to: '/cramming',
    no: '03',
    name: '速览 · 考前速查',
    desc: '把一章压成一页：三步判读、通法、易错点，考前十分钟翻一遍。',
    meta: computed(() => `${COURSES.cramming.length} 门课 · ${stats.value.cramming} 节`)
  }
]

const demos = [
  { to: '/knowledge?course=model-atlas&section=fish-1-1', tag: '农科模型馆 1.1', name: '鱼类外部形态 3D 模型', desc: '旋转、切视角、点标注：鲤、加州鲈、斑点叉尾鮰、虹鳟四种鱼的外部形态。' },
  { to: '/knowledge?course=model-atlas&section=fish-1-2', tag: '农科模型馆 1.2', name: '常见养殖鱼类图鉴', desc: '10 种华中常见养殖鱼的照片图鉴，看完直接进入看图自测。' },
  { to: '/knowledge?course=model-atlas&section=aquatic-1-3', tag: '农科模型馆 1.3', name: '水生经济动物 3D 模型', desc: '蟹、龙虾、章鱼、海龟、水母、海豚、小丑鱼 7 种水生动物，点标注认部位。' },
  { to: '/knowledge?course=model-atlas&section=growth-2-1', tag: '农科模型馆 2.1', name: '作物生长阶段 3D 模型', desc: '大豆、玉米、小麦各四个生育时期，从种子萌发到成熟逐期对照。' },
  { to: '/knowledge?course=model-atlas&section=cell-2-2', tag: '农科模型馆 2.2', name: '动物细胞 3D 模型', desc: '写实纵剖模型，点选细胞核、线粒体、内质网、高尔基体等 8 种结构。' },
  { to: '/knowledge?course=model-atlas&section=cell-2-3', tag: '农科模型馆 2.3', name: '植物细胞 3D 模型', desc: '写实剖切模型，点选细胞壁、液泡、叶绿体、高尔基体等 8 种结构。' },
  { to: '/knowledge?course=model-atlas&section=chloroplast-2-4', tag: '农科模型馆 2.4', name: '叶绿体 3D 模型', desc: '剖面看基粒、类囊体薄膜与基质，对应光反应和暗反应场所。' },
  { to: '/knowledge?course=model-atlas&section=mitochondria-2-5', tag: '农科模型馆 2.5', name: '线粒体 3D 模型', desc: '纵剖看外膜、内膜、嵴、基质与膜间隙，对应有氧呼吸三阶段。' },
  { to: '/knowledge?course=model-atlas&section=membrane-2-6', tag: '农科模型馆 2.6', name: '细胞膜流动镶嵌模型', desc: '磷脂双分子层、亲水头部、疏水尾部、膜蛋白与糖蛋白 5 个标注。' },
  { to: '/knowledge?course=model-atlas&section=growth-2-7', tag: '农科模型馆 2.7', name: '作物生育时期 3D 模型（二）', desc: '水稻、棉花、甘蔗、马铃薯、番茄、向日葵、西瓜、草莓各四个生育时期，圆点自动落在各期植株顶端。' },
  { to: '/knowledge?course=model-atlas&section=organs-2-8', tag: '农科模型馆 2.8', name: '植物器官 3D 模型', desc: '叶、郁金香、橡子、松果：看叶脉叶缘、花被片、壳斗与种鳞鳞盾。' },
  { to: '/knowledge?course=model-atlas&section=microbes-2-9', tag: '农科模型馆 2.9', name: '微生物与分子 3D 模型', desc: '细菌、病毒、原核细胞、DNA、蛋白质、神经元、血细胞 7 个模型。' },
  { to: '/knowledge?course=model-atlas&section=sheep-3-1', tag: '农科模型馆 3.1', name: '绵羊外貌与体尺 3D 模型', desc: '写实黑脸绵羊：10 个外貌部位 + 体高、体长、胸围测量示意线。' },
  { to: '/knowledge?course=model-atlas&section=cow-3-2', tag: '农科模型馆 3.2', name: '奶牛外貌与体尺 3D 模型', desc: '荷斯坦奶牛：10 个外貌部位 + 体高、体长、胸围测量示意线。' },
  { to: '/knowledge?course=model-atlas&section=pig-3-3', tag: '农科模型馆 3.3', name: '猪外貌与体尺 3D 模型', desc: '写实猪：10 个外貌部位 + 体高、体长、胸围测量示意线。' },
  { to: '/knowledge?course=model-atlas&section=chicken-4-1', tag: '农科模型馆 4.1', name: '鸡外貌部位 3D 模型', desc: '冠、喙、肉髯、胸、翅、尾、腿、脚等 10 个外貌部位。' },
  { to: '/knowledge?course=model-atlas&section=duck-4-2', tag: '农科模型馆 4.2', name: '鸭外貌部位 3D 模型', desc: '绿头鸭公鸭：喙、头、颈、胸、翼镜、蹼等 9 个外貌部位。' },
  { to: '/knowledge?course=model-atlas&section=farmanimals-3-4', tag: '农科模型馆 3.4', name: '其他畜禽外貌 3D 模型', desc: '马、山羊、兔、驴、野牛、天鹅 6 种畜禽外貌，点标注认部位。' },
  { to: '/knowledge?course=plant-physiology&section=pp-2-1', tag: '植物生理学 2.1', name: '光响应曲线', desc: '拖动光强，观察净光合速率、光补偿点与光饱和点如何变化。' },
  { to: '/knowledge?course=genetics&section=gen-1-1', tag: '遗传学 1.1', name: '孟德尔分离比模拟', desc: '拖动样本量 N，看 3:1 如何在随机中逼近。' },
  { to: '/knowledge?course=soil-fertilizer&section=soil-1-1', tag: '土壤肥料学 1.1', name: '土壤质地三角图', desc: '拖动砂粒、黏粒含量，自动落点并读出质地类型。' }
]
const demoCount = demos.length

function groupCourses(g) {
  return COURSES.knowledge.filter((c) => c.group === g)
}

function sectionCount(course) {
  return course.chapters.reduce((n, ch) => n + ch.sections.length, 0)
}
function firstSection(course) {
  return course.chapters[0].sections[0].slug
}
</script>

<template>
  <div class="home">
    <!-- Hero -->
    <section class="hero">
      <div class="page-frame hero-grid">
        <div class="hero-copy">
          <div class="eyebrow">华中农业大学 · 农学类课程复习</div>
          <h1 class="hero-title serif">把农学专业课，<br />读成一张<span class="hl">可交互</span>的地图</h1>
          <p class="hero-sub">
            耕读农学把植物学、植物生理学、遗传学、土壤肥料学等农学核心课程的讲义、习题与考前速览放在同一处。
            公式可读、图可拖动、例题带完整推导。
          </p>
          <div class="hero-actions">
            <RouterLink to="/knowledge" class="btn-dark hero-btn">进入知识库</RouterLink>
            <RouterLink to="/ai" class="btn-ghost hero-btn">AI 伴学 →</RouterLink>
          </div>
          <p class="hero-meta">{{ stats.courses }} 门课程 · {{ stats.sections }} 节讲义 · {{ demoCount }} 个交互演示 · 离线可用</p>
        </div>

        <div class="hero-books" aria-hidden="true">
          <div class="stack-book stack-l">
            <BookCover :course="stacks[2]" />
          </div>
          <div class="stack-book stack-r">
            <BookCover :course="stacks[1]" />
          </div>
          <div class="stack-book stack-c">
            <BookCover :course="stacks[0]" />
          </div>
        </div>
      </div>
    </section>

    <!-- Stats -->
    <section class="stat-band">
      <div class="page-frame stat-grid">
        <div class="stat">
          <div class="stat-num serif">{{ stats.courses }}</div>
          <div class="stat-label">门农学核心课程</div>
        </div>
        <div class="stat">
          <div class="stat-num serif">{{ stats.sections }}</div>
          <div class="stat-label">节系统讲义</div>
        </div>
        <div class="stat">
          <div class="stat-num serif">{{ stats.exercises }}</div>
          <div class="stat-label">节题型专题</div>
        </div>
        <div class="stat">
          <div class="stat-num serif">{{ demoCount }}</div>
          <div class="stat-label">个交互演示</div>
        </div>
      </div>
    </section>

    <!-- 三套库 -->
    <section class="band">
      <div class="page-frame">
        <div class="band-head">
          <div class="eyebrow">学习路径</div>
          <h2 class="band-title serif">一个入口，三套学习库</h2>
        </div>
        <div class="lib-grid">
          <RouterLink v-for="l in libraries" :key="l.no" :to="l.to" class="lib-card">
            <div class="lib-no serif">{{ l.no }}</div>
            <h3 class="lib-name serif">{{ l.name }}</h3>
            <p class="lib-desc">{{ l.desc }}</p>
            <div class="lib-foot">
              <span class="lib-meta">{{ l.meta.value }}</span>
              <span class="lib-arrow">→</span>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- 课程总览 -->
    <section class="band band-tint">
      <div class="page-frame">
        <div class="band-head">
          <div class="eyebrow">课程总览</div>
          <h2 class="band-title serif">九本书，一条华农农学的复习主线</h2>
        </div>
        <div v-for="g in GROUPS" :key="g" class="group-block">
          <div class="group-head">
            <h3 class="group-name serif">{{ g }}</h3>
            <span class="group-count">{{ groupCourses(g).length }} 门</span>
            <span class="group-line"></span>
          </div>
          <div class="course-grid">
            <RouterLink
              v-for="c in groupCourses(g)"
              :key="c.slug"
              :to="{ path: '/knowledge', query: { course: c.slug, section: firstSection(c) } }"
              class="course-card"
            >
              <div class="course-cover">
                <BookCover :course="c" />
              </div>
              <div class="course-info">
                <div class="course-title serif">{{ c.title }}</div>
                <p class="course-desc">{{ c.description }}</p>
                <div class="course-meta">{{ sectionCount(c) }} 节 · {{ c.audience }}</div>
              </div>
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- 交互演示 -->
    <section class="band">
      <div class="page-frame">
        <div class="band-head">
          <div class="eyebrow">交互演示</div>
          <h2 class="band-title serif">动手拖一拖，比背十遍定义快</h2>
        </div>
        <div class="demo-grid">
          <RouterLink v-for="d in demos" :key="d.name" :to="d.to" class="demo-card">
            <span class="demo-tag">{{ d.tag }}</span>
            <h3 class="demo-name serif">{{ d.name }}</h3>
            <p class="demo-desc">{{ d.desc }}</p>
            <span class="demo-go">打开演示 →</span>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="cta">
      <div class="page-frame cta-inner">
        <div>
          <h2 class="cta-title serif">从一本书开始，今天耕一块地</h2>
          <p class="cta-sub">挑一门课读一节，或者直接组一套题检验复习进度。</p>
        </div>
        <div class="cta-actions">
          <RouterLink to="/knowledge" class="btn-light">进入知识库</RouterLink>
          <RouterLink to="/exam" class="btn-outline-light">智能组卷</RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home {
  padding-top: 8px;
}

/* Hero */
.hero {
  padding: 64px 0 56px;
}
.hero-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 48px;
  align-items: center;
}
.hero-title {
  margin: 14px 0 20px;
  font-size: 50px;
  line-height: 1.22;
  letter-spacing: 0.01em;
  color: var(--ink);
  font-weight: 700;
}
.hero-title .hl {
  color: var(--accent);
  position: relative;
  white-space: nowrap;
}
.hero-title .hl::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 4px;
  height: 8px;
  background: rgba(200, 117, 31, 0.16);
  z-index: -1;
}
.hero-sub {
  margin: 0 0 26px;
  font-size: 17px;
  line-height: 1.9;
  color: var(--ink-2);
  max-width: 540px;
}
.hero-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}
.hero-btn {
  padding: 10px 22px;
  font-size: 15px;
}
.hero-meta {
  margin: 0;
  font-size: 13px;
  color: var(--muted);
  letter-spacing: 0.01em;
}

.hero-books {
  position: relative;
  height: 440px;
}
.stack-book {
  position: absolute;
  width: 232px;
  transition: transform 0.35s ease;
}
.stack-c {
  left: 50%;
  top: 30px;
  margin-left: -116px;
  z-index: 3;
  transform: rotate(-3deg);
}
.stack-l {
  left: 0;
  top: 78px;
  z-index: 1;
  transform: rotate(-11deg) scale(0.86);
  opacity: 0.94;
}
.stack-r {
  right: 0;
  top: 78px;
  z-index: 2;
  transform: rotate(9deg) scale(0.86);
  opacity: 0.94;
}
.hero-books:hover .stack-c {
  transform: rotate(-1deg) translateY(-6px);
}
.hero-books:hover .stack-l {
  transform: rotate(-14deg) scale(0.86) translateX(-8px);
}
.hero-books:hover .stack-r {
  transform: rotate(12deg) scale(0.86) translateX(8px);
}

/* Stats */
.stat-band {
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.55);
}
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}
.stat {
  padding: 26px 8px;
  text-align: center;
  border-left: 1px solid var(--line-soft);
}
.stat:first-child {
  border-left: 0;
}
.stat-num {
  font-size: 38px;
  font-weight: 700;
  color: var(--navy);
  line-height: 1.15;
}
.stat-label {
  margin-top: 4px;
  font-size: 13.5px;
  color: var(--muted);
}

/* Bands */
.band {
  padding: 68px 0 0;
}
.band-tint {
  margin-top: 68px;
  padding: 60px 0 68px;
  background: #f5f6f8;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}
.band-tint + .band {
  padding-top: 68px;
}
.band-head {
  margin-bottom: 30px;
}
.band-title {
  margin: 8px 0 0;
  font-size: 34px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.3;
}

/* 三套库 */
.lib-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}
.lib-card {
  display: flex;
  flex-direction: column;
  padding: 28px 26px 22px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}
.lib-card:hover {
  transform: translateY(-3px);
  border-color: #c9d0dc;
  box-shadow: 0 14px 30px -18px rgba(22, 35, 63, 0.35);
}
.lib-no {
  font-size: 15px;
  color: var(--accent);
  letter-spacing: 0.08em;
  font-weight: 700;
}
.lib-name {
  margin: 10px 0 10px;
  font-size: 23px;
  font-weight: 700;
  color: var(--ink);
}
.lib-desc {
  margin: 0 0 22px;
  font-size: 14.5px;
  line-height: 1.8;
  color: #4a5364;
  min-height: 52px;
}
.lib-foot {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 14px;
  border-top: 1px solid var(--line-soft);
}
.lib-meta {
  font-size: 12.5px;
  color: var(--muted);
}
.lib-arrow {
  color: var(--ink);
  font-size: 17px;
  transition: transform 0.2s ease;
}
.lib-card:hover .lib-arrow {
  transform: translateX(4px);
  color: var(--accent);
}

/* 课程总览 */
.group-block {
  margin-top: 34px;
}
.group-block:first-of-type {
  margin-top: 0;
}
.group-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 18px;
}
.group-name {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--navy);
}
.group-count {
  font-size: 12.5px;
  color: var(--muted);
}
.group-line {
  flex: 1;
  height: 1px;
  background: var(--line);
  align-self: center;
}
.course-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 22px;
}
.course-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 14px 14px 18px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 4px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.course-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 32px -18px rgba(22, 35, 63, 0.4);
}
.course-cover .book {
  transition: none;
}
.course-info {
  padding: 0 4px;
}
.course-title {
  font-size: 19px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 6px;
}
.course-desc {
  margin: 0 0 10px;
  font-size: 13px;
  line-height: 1.75;
  color: #5a6373;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.course-meta {
  font-size: 12px;
  color: var(--muted);
}

/* 交互演示 */
.demo-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.demo-card {
  display: flex;
  flex-direction: column;
  padding: 26px 24px 22px;
  background: #fff;
  border: 1px solid var(--line);
  border-top: 3px solid var(--navy);
  border-radius: 2px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.demo-card:hover {
  border-top-color: var(--accent);
  box-shadow: 0 14px 30px -20px rgba(22, 35, 63, 0.4);
}
.demo-tag {
  font-size: 12px;
  color: var(--muted);
  letter-spacing: 0.04em;
}
.demo-name {
  margin: 8px 0 10px;
  font-size: 22px;
  font-weight: 700;
  color: var(--ink);
}
.demo-desc {
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.8;
  color: #4a5364;
  flex: 1;
}
.demo-go {
  font-size: 13.5px;
  color: var(--accent);
  font-weight: 600;
}

/* CTA */
.cta {
  margin-top: 76px;
  background: var(--navy);
  color: #eef1f7;
  padding: 46px 0;
}
.cta-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
  flex-wrap: wrap;
}
.cta-title {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 700;
  color: #f6f4ee;
}
.cta-sub {
  margin: 0;
  font-size: 14.5px;
  color: #b9c4d8;
}
.cta-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.btn-light {
  display: inline-flex;
  align-items: center;
  padding: 10px 22px;
  background: #f6f4ee;
  color: var(--navy);
  border-radius: 3px;
  font-size: 14.5px;
  font-weight: 600;
}
.btn-light:hover {
  background: #fff;
}
.btn-outline-light {
  display: inline-flex;
  align-items: center;
  padding: 10px 22px;
  border: 1px solid rgba(238, 241, 247, 0.45);
  color: #eef1f7;
  border-radius: 3px;
  font-size: 14.5px;
}
.btn-outline-light:hover {
  border-color: #fff;
  background: rgba(255, 255, 255, 0.08);
}

@media (max-width: 960px) {
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .hero-books {
    height: 360px;
    max-width: 460px;
    margin: 0 auto;
    width: 100%;
  }
  .stack-book {
    width: 190px;
  }
  .stack-c {
    margin-left: -95px;
  }
  .course-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .lib-grid {
    grid-template-columns: 1fr;
  }
  .demo-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 760px) {
  .hero {
    padding: 34px 0 36px;
  }
  .hero-title {
    font-size: 32px;
    margin: 10px 0 14px;
  }
  .hero-sub {
    font-size: 15px;
    margin-bottom: 20px;
  }
  .hero-books {
    height: 290px;
  }
  .stack-book {
    width: 150px;
  }
  .stack-c {
    margin-left: -75px;
    top: 20px;
  }
  .stack-l,
  .stack-r {
    top: 56px;
  }
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .stat {
    border-left: 0;
    padding: 16px 4px;
  }
  .stat-num {
    font-size: 28px;
  }
  .band {
    padding-top: 44px;
  }
  .band-tint {
    margin-top: 44px;
    padding: 40px 0 46px;
  }
  .band-title {
    font-size: 25px;
  }
  .course-grid {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .course-card {
    padding: 10px 10px 12px;
    gap: 8px;
  }
  .course-title {
    font-size: 16px;
  }
  .course-desc {
    display: none;
  }
  .course-meta {
    font-size: 11px;
    line-height: 1.5;
  }
  .cta {
    margin-top: 48px;
    padding: 32px 0;
  }
  .cta-title {
    font-size: 22px;
  }
}
</style>