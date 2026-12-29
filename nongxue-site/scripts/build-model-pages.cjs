// 生成农科模型馆的 3D 模型页（统一模板 + vendor/agri-viewer.js 引擎）
// 模型来源：Grab3D（CC0）写实模型，压缩后以 base64 GLB 存于 public/interactive/vendor/models/*.js
// 用法：node scripts/build-model-pages.cjs   （输出到 public/interactive/*.html）
const fs = require('fs')
const path = require('path')

const CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
    color: #232830; font-size: 13.5px; line-height: 1.6; padding: 12px 14px 10px;
    -webkit-font-smoothing: antialiased;
  }
  .stage { display: grid; grid-template-columns: minmax(0, 1fr) 244px; gap: 14px; align-items: start; }
  .main { min-width: 0; }
  .tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .tab {
    font-family: inherit; font-size: 12.5px; padding: 5px 12px; border-radius: 4px; cursor: pointer;
    border: 1px solid #d5dbe6; background: #fff; color: #1f3159; line-height: 1.5;
  }
  .tab:hover { border-color: #aab5c8; }
  .tab.on { background: #1f3159; border-color: #1f3159; color: #fff; }
  .viewport {
    position: relative; height: 344px; border: 1px solid #dfe4ec; border-radius: 8px; overflow: hidden;
    background: radial-gradient(120% 95% at 50% 38%, #ffffff 0%, #edf3f8 58%, #dde8f1 100%);
    touch-action: none; user-select: none; cursor: grab;
  }
  .viewport:active { cursor: grabbing; }
  .viewport canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .loading {
    position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
    color: #7c8597; font-size: 12.5px; letter-spacing: .04em; pointer-events: none;
  }
  .dots { position: absolute; inset: 0; pointer-events: none; }
  .dot {
    position: absolute; left: 0; top: 0; width: 20px; height: 20px; margin: -10px 0 0 -10px;
    display: flex; align-items: center; justify-content: center; border-radius: 50%;
    background: rgba(31, 49, 89, .9); color: #fff; font-size: 11px; font-weight: 700;
    border: 2px solid rgba(255, 255, 255, .92); cursor: pointer; pointer-events: auto;
    box-shadow: 0 2px 6px rgba(22, 35, 63, .28); transition: background .15s ease, transform .15s ease;
    font-variant-numeric: tabular-nums; line-height: 1;
  }
  .dot:hover { background: #c8751f; }
  .dot.on { background: #c8751f; transform: scale(1.22); z-index: 3; }
  .dot-tag {
    position: absolute; left: 16px; top: 50%; transform: translateY(-50%); white-space: nowrap;
    background: #1f3159; color: #fff; font-size: 11.5px; line-height: 1.4; padding: 2px 7px; border-radius: 3px;
    pointer-events: none; display: none;
  }
  .dot.on .dot-tag { display: block; }
  .rtag {
    position: absolute; left: 0; top: 0; white-space: nowrap; font-size: 11px; line-height: 1.4;
    padding: 2px 7px; border-radius: 3px; pointer-events: none; color: #fff; display: block;
  }
  .rtag.h { background: #1f3159; }
  .rtag.l { background: #c8751f; }
  .rtag.c { background: #2f7d5b; }
  .viewbar { position: absolute; left: 10px; bottom: 10px; display: flex; gap: 5px; align-items: center; }
  #viewBtns { display: inline-flex; gap: 5px; }
  .viewbar button {
    font-family: inherit; font-size: 11.5px; padding: 4px 9px; border-radius: 4px; cursor: pointer;
    border: 1px solid #cfd7e4; background: rgba(255, 255, 255, .88); color: #1f3159; line-height: 1.5;
  }
  .viewbar button:hover { border-color: #8ea0bd; }
  .viewbar button.on { background: #1f3159; border-color: #1f3159; color: #fff; }
  .drag-tip {
    position: absolute; right: 10px; bottom: 12px; font-size: 11px; color: #7c8597;
    background: rgba(255, 255, 255, .78); padding: 2px 7px; border-radius: 3px; pointer-events: none;
  }
  .panel { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
  .sp-head { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
  .sp-name { font-family: "Noto Serif SC", "Songti SC", "STSong", Georgia, serif; font-size: 22px; font-weight: 700; color: #16233f; line-height: 1.2; }
  .sp-sub { font-size: 11px; color: #7c8597; }
  .sp-intro { margin: 0; font-size: 12.5px; color: #3d4658; line-height: 1.7; }
  .part-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .part {
    font-family: inherit; font-size: 12px; padding: 5px 2px; border-radius: 4px; cursor: pointer;
    border: 1px solid #e2e5ea; background: #f6f8fb; color: #3d4658; line-height: 1.5;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .part:hover { border-color: #aab5c8; }
  .part.on { background: #1f3159; border-color: #1f3159; color: #fff; }
  .detail { border: 1px solid #e2e5ea; border-radius: 6px; padding: 9px 11px; background: #fbfaf6; min-height: 96px; }
  .detail .k { font-size: 11px; color: #7c8597; }
  .d-name { font-size: 15px; font-weight: 700; color: #1f3159; line-height: 1.4; margin-top: 1px; }
  .d-desc { margin: 3px 0 0; font-size: 12px; color: #4a5364; line-height: 1.68; }
  .legend { display: flex; gap: 10px; flex-wrap: wrap; font-size: 11.5px; color: #4a5364; }
  .legend i { display: inline-block; width: 16px; height: 3px; border-radius: 2px; margin-right: 4px; vertical-align: middle; }
  .hint { margin: 9px 0 0; font-size: 11.5px; color: #7c8597; line-height: 1.6; }
  @media (max-width: 620px) {
    body { padding: 10px 12px 8px; }
    .stage { grid-template-columns: 1fr; gap: 10px; }
    .viewport { height: 240px; }
    .panel { gap: 7px; }
    .sp-name { font-size: 18px; }
    .sp-intro { font-size: 12px; line-height: 1.55; }
    .part-grid { grid-template-columns: repeat(4, 1fr); gap: 5px; }
    .part { font-size: 11px; padding: 4px 1px; }
    .d-desc { font-size: 11.5px; line-height: 1.55; }
    .detail { min-height: 0; }
    .drag-tip { display: none; }
    .hint { display: none; }
  }
`

const HTML = (p) => `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.title}</title>
<style>${CSS}</style>
</head>
<body>
<div class="stage">
  <div class="main">
    <div class="tabs" id="tabs" role="tablist"></div>
    <div class="viewport" id="viewport">
      <canvas id="cv"></canvas>
      <div class="loading" id="loading">3D 模型加载中…</div>
      <div class="dots" id="dots"></div>
      <div class="viewbar" id="viewbar">
        <span id="viewBtns"></span>
        <button id="btnRuler" style="display:none">体尺测量</button>
        <button id="btnAuto" class="on">缓转</button>
      </div>
      <span class="drag-tip">拖动旋转 · 点圆点看标注</span>
    </div>
  </div>
  <aside class="panel">
    <div class="sp-head"><span class="sp-name" id="spName">—</span><span class="sp-sub" id="spSub"></span></div>
    <p class="sp-intro" id="spIntro">—</p>
    <div class="part-grid" id="partGrid" aria-label="部位"></div>
    <div class="detail">
      <span class="k" id="dK">当前部位</span>
      <div class="d-name" id="dName">—</div>
      <p class="d-desc" id="dDesc">—</p>
    </div>
  </aside>
</div>
<p class="hint">${p.hint}</p>
<script src="./vendor/three.bundle.js"></script>
${p.scripts.map(s => `<script src="./vendor/models/${s}.js"></script>`).join('\n')}
<script>window.AGR_PAGE = ${JSON.stringify(p.cfg, null, 2).replace(/</g, '\\u003c')};</script>
<script src="./vendor/agri-viewer.js"></script>
</body>
</html>
`

// ———————————————————————————— 视图预设 ————————————————————————————
const ANIMAL_VIEWS = [
  { id: 'obl', label: '斜视', y: -0.32, x: -0.06, auto: true },
  { id: 'side', label: '侧视', y: 0, x: 0, auto: true },
  { id: 'top', label: '背视', y: 0, x: 1.25, auto: false }
]
const CELL_VIEWS = [
  { id: 'front', label: '正视', y: 0, x: -0.2, auto: true },
  { id: 'top', label: '俯视', y: 0, x: 1.1, auto: false },
  { id: 'obl', label: '斜视', y: -0.5, x: -0.45, auto: true }
]
const TOPCUT_VIEWS = [
  { id: 'front', label: '斜视', y: -0.45, x: 0.95, auto: true },
  { id: 'top', label: '俯视', y: 0, x: 1.25, auto: false },
  { id: 'side', label: '侧视', y: 0, x: 0.25, auto: true }
]
const RULER_LEGEND = [
  { color: '#1f3159', text: '体高：鬐甲最高点→地面' },
  { color: '#c8751f', text: '体长：肩端前缘→坐骨结节后缘' },
  { color: '#2f7d5b', text: '胸围：绕胸一周' }
]

// —— 畜禽（fx：0 头端→1 尾端；fy：0 底→1 顶；fz：0 背→1 镜头侧）——
const pigParts = [
  { id: 'head', label: '头', fx: 0.10, fy: 0.74, fz: 0.62, desc: '头的大小、额宽与面部线条因品种而异；肉用型猪头较小、额平、面侧微凹，头颈结合紧凑。' },
  { id: 'ear', label: '耳', fx: 0.15, fy: 0.92, fz: 0.6, desc: '耳的大小、厚薄及直立或下垂是品种特征之一（如大约克夏耳直立，长白猪耳前倾下垂）。' },
  { id: 'snout', label: '鼻端', fx: 0.045, fy: 0.65, fz: 0.72, desc: '鼻端（鼻镜）宽而平、鼻孔大，适应拱土觅食；鼻端皮肤薄、血管丰富，是临床观察的重要部位。' },
  { id: 'withers', label: '鬐甲', fx: 0.37, fy: 0.82, fz: 0.7, desc: '颈与背交界处的隆起，是测量体高的骨性标志；要求宽而平，与肩部衔接良好。' },
  { id: 'back', label: '背腰', fx: 0.56, fy: 0.82, fz: 0.7, desc: '鬐甲到尻之间的部分；要求宽、平、直，背腰长而平直说明产肉性能好。' },
  { id: 'rump', label: '尻', fx: 0.84, fy: 0.77, fz: 0.7, desc: '腰后到坐骨结节的部分；要求长、宽、平，大腿丰满，与产肉量密切相关。' },
  { id: 'chest', label: '胸', fx: 0.25, fy: 0.47, fz: 0.78, desc: '胸要宽深，肋骨开张良好；胸围是估算体重的重要体尺。' },
  { id: 'belly', label: '腹', fx: 0.6, fy: 0.35, fz: 0.76, desc: '腹部要充实、不下垂，腹线平直；腹部过大影响胴体品质。' },
  { id: 'tail', label: '尾', fx: 0.925, fy: 0.74, fz: 0.6, desc: '尾根着生位置因品种而异，尾端多卷曲；尾根位置高、尾中等长为佳。' },
  { id: 'legs', label: '四肢', fx: 0.49, fy: 0.15, fz: 0.78, desc: '四肢要端正、结实，系部角度适中，蹄壳坚实；肢势不正影响利用年限。' }
]
const sheepParts = [
  { id: 'head', label: '头', fx: 0.11, fy: 0.84, fz: 0.72, desc: '观察头的大小、额宽、嘴形与眼耳状态；头颈结合要紧凑。' },
  { id: 'neck', label: '颈', fx: 0.235, fy: 0.74, fz: 0.74, desc: '连接头与躯干；肉用羊颈短而厚，颈的长短与肉的厚薄随品种和用途而异。' },
  { id: 'withers', label: '鬐甲', fx: 0.34, fy: 0.81, fz: 0.7, desc: '颈与背交界处的最高点，是测量体高的骨性标志；要求宽而平。' },
  { id: 'back', label: '背', fx: 0.55, fy: 0.82, fz: 0.7, desc: '鬐甲到腰之间的部分；要求宽、平、直，背膘厚说明肉用性能好。' },
  { id: 'loin', label: '腰', fx: 0.73, fy: 0.82, fz: 0.7, desc: '背与尻之间的部分；腰部要宽而平，是肉用羊产肉的重要部位。' },
  { id: 'rump', label: '尻', fx: 0.86, fy: 0.79, fz: 0.7, desc: '腰后到坐骨结节（尾根）的部分；尻部要宽、长、平，与体长和产肉量有关。' },
  { id: 'chest', label: '胸', fx: 0.29, fy: 0.47, fz: 0.82, desc: '胸要宽深，前胸突出；胸围是估算体重的重要体尺。' },
  { id: 'belly', label: '腹', fx: 0.6, fy: 0.35, fz: 0.78, desc: '腹部要充实而不下垂；腹部大小与采食、妊娠等有关。' },
  { id: 'tail', label: '尾', fx: 0.945, fy: 0.7, fz: 0.62, desc: '绵羊尾因品种而异：有长尾、短瘦尾、短脂尾、长脂尾等类型（如小尾寒羊为短脂尾）。' },
  { id: 'legs', label: '四肢', fx: 0.4, fy: 0.18, fz: 0.74, desc: '观察四肢长短、粗细、肢势是否端正，蹄质是否坚实。' }
]
const cowParts = [
  { id: 'head', label: '头', fx: 0.15, fy: 0.75, fz: 0.72, desc: '乳用牛头清秀，额宽适中，鼻镜宽平；眼大有神，口角对称。' },
  { id: 'ear', label: '耳', fx: 0.18, fy: 0.86, fz: 0.65, desc: '耳的大小、姿态与品种有关；荷斯坦奶牛耳中等大、灵活。' },
  { id: 'neck', label: '颈', fx: 0.245, fy: 0.68, fz: 0.7, desc: '乳用牛颈薄而长，颈与肩结合良好；颈过厚是肉用倾向。' },
  { id: 'withers', label: '鬐甲', fx: 0.36, fy: 0.84, fz: 0.7, desc: '颈背交界处，测量体高的骨性标志；乳用牛鬐甲宜略高、窄。' },
  { id: 'back', label: '背腰', fx: 0.56, fy: 0.85, fz: 0.7, desc: '背腰要平直、宽窄适中，不能塌腰或弓背；背腰长则体躯容积大。' },
  { id: 'rump', label: '尻', fx: 0.85, fy: 0.82, fz: 0.7, desc: '尻部要长、宽、平，坐骨结节高；尻长宽与产奶量及分娩有关。' },
  { id: 'belly', label: '腹', fx: 0.6, fy: 0.37, fz: 0.78, desc: '腹大而不下垂（乳用牛腹腔容积大），腹线平直。' },
  { id: 'udder', label: '乳房', fx: 0.7, fy: 0.24, fz: 0.74, desc: '乳房发达、前伸后延，四个乳区均匀，乳头大小适中；乳房是奶牛最重要的生产器官。' },
  { id: 'tail', label: '尾', fx: 0.953, fy: 0.53, fz: 0.55, desc: '尾细长，尾帚到达飞节；尾巴灵活，用于驱赶蚊蝇。' },
  { id: 'legs', label: '四肢', fx: 0.45, fy: 0.12, fz: 0.78, desc: '四肢要端正、结实，系部有力，蹄形正常；肢势不正影响利用年限。' }
]
const chickenParts = [
  { id: 'comb', label: '冠', fx: 0.1, fy: 0.92, fz: 0.55, desc: '皮肤衍生物，公鸡冠大而直立，母鸡冠小而薄；冠色鲜红为健康标志，苍白或发绀提示疾病。' },
  { id: 'beak', label: '喙', fx: 0.02, fy: 0.83, fz: 0.55, desc: '角质化的喙，用于啄食；上下喙长短一致、闭合良好。' },
  { id: 'wattle', label: '肉髯', fx: 0.08, fy: 0.76, fz: 0.62, desc: '下颌两侧下垂的皮肤皱褶，又称肉垂；健壮公鸡肉髯大而鲜红。' },
  { id: 'neck', label: '头颈', fx: 0.24, fy: 0.76, fz: 0.68, desc: '头部羽毛常有冠羽、胡须等品种特征；颈部羽毛细长（颈羽），颈长短适中。' },
  { id: 'breast', label: '胸', fx: 0.32, fy: 0.51, fz: 0.88, desc: '胸要宽、深而丰满，龙骨直；胸肌发达是肉用性能的重要标志。' },
  { id: 'back', label: '背', fx: 0.53, fy: 0.6, fz: 0.72, desc: '背要平直而宽，背羽与鞍羽覆盖良好。' },
  { id: 'wing', label: '翅', fx: 0.508, fy: 0.507, fz: 0.9, desc: '翼羽分主翼羽、副翼羽等；飞翔能力已退化，但翼仍用于平衡与短距离扑飞。' },
  { id: 'tail', label: '尾', fx: 0.847, fy: 0.747, fz: 0.58, desc: '尾羽包括主尾羽和镰羽；公鸡尾羽长而弯曲呈镰刀状，母鸡尾羽短。' },
  { id: 'leg', label: '腿', fx: 0.49, fy: 0.2, fz: 0.82, desc: '胫部覆羽或裸露视品种而定（如乌骨鸡有毛腿）；腿要粗壮结实。' },
  { id: 'foot', label: '脚', fx: 0.457, fy: 0.1, fz: 0.78, desc: '脚有四趾（第一趾向后），趾端有爪；脚色、鳞片与距是品种特征。' }
]
const duckParts = [
  { id: 'beak', label: '喙', fx: 0.07, fy: 0.80, fz: 0.6, desc: '宽平而扁，边缘有锯齿状板齿，喙端有喙豆；绿头鸭公鸭喙黄绿色，母鸭喙色较暗。' },
  { id: 'head', label: '头', fx: 0.14, fy: 0.84, fz: 0.62, desc: '头大而圆；绿头鸭公鸭头颈墨绿色、具金属光泽。' },
  { id: 'neck', label: '颈', fx: 0.23, fy: 0.78, fz: 0.65, desc: '颈较长而灵活；绿头鸭公鸭颈部有白色颈环。' },
  { id: 'breast', label: '胸', fx: 0.284, fy: 0.492, fz: 0.88, desc: '胸深而宽，胸肌发达；胸骨龙骨突高。' },
  { id: 'belly', label: '腹', fx: 0.505, fy: 0.231, fz: 0.84, desc: '腹宽而圆，产蛋鸭腹大柔软（俗称“产蛋窝”）。' },
  { id: 'wing', label: '翅', fx: 0.568, fy: 0.44, fz: 0.88, desc: '翅小，翼镜（镜羽）蓝紫色具金属光泽，是绿头鸭的重要特征。' },
  { id: 'back', label: '背', fx: 0.5, fy: 0.61, fz: 0.74, desc: '背宽长，向后略倾斜。' },
  { id: 'tail', label: '尾', fx: 0.897, fy: 0.348, fz: 0.55, desc: '尾短，公鸭尾羽中央有向上卷曲的性羽。' },
  { id: 'web', label: '蹼', fx: 0.417, fy: 0.06, fz: 0.78, desc: '脚短而靠后，三趾间有蹼，第四趾小而不着蹼，利于游泳。' }
]

// —— 动植物细胞与细胞器（Grab3D 写实剖切模型）——
const animalCellParts = [
  { id: 'membrane', label: '细胞膜', fx: 0.477, fy: 0.1, fz: 0.88, desc: '由磷脂双分子层和蛋白质构成，具选择透过性，控制物质进出细胞，并进行细胞间的信息交流。' },
  { id: 'nucleus', label: '细胞核', fx: 0.37, fy: 0.51, fz: 0.77, desc: '遗传信息库，是细胞代谢和遗传的控制中心；由核膜、核仁、染色质组成。' },
  { id: 'nucleolus', label: '核仁', fx: 0.461, fy: 0.532, fz: 0.71, desc: '与某种 RNA（rRNA）的合成以及核糖体的形成有关。' },
  { id: 'er', label: '内质网', fx: 0.726, fy: 0.465, fz: 0.61, desc: '由膜连接成的网状结构；粗面内质网上附着核糖体，是蛋白质合成与加工的场所。' },
  { id: 'golgi', label: '高尔基体', fx: 0.627, fy: 0.301, fz: 0.86, desc: '对来自内质网的蛋白质进行加工、分类和包装的“车间”及“发送站”。' },
  { id: 'mito', label: '线粒体', fx: 0.339, fy: 0.299, fz: 0.88, desc: '有氧呼吸的主要场所，是细胞的“动力车间”；具双层膜，内膜向内折叠成嵴。' },
  { id: 'ribosome', label: '核糖体', fx: 0.299, fy: 0.318, fz: 0.9, desc: '“生产蛋白质的机器”，由 rRNA 和蛋白质组成，游离或附着在内质网上。' },
  { id: 'lysosome', label: '溶酶体', fx: 0.892, fy: 0.424, fz: 0.71, desc: '“消化车间”，内含多种水解酶，能分解衰老、损伤的细胞器，吞噬并杀死侵入的病毒或细菌。' }
]
const plantCellParts = [
  { id: 'wall', label: '细胞壁', fx: 0.044, fy: 0.526, fz: 0.89, desc: '位于细胞最外层，主要成分是纤维素和果胶；起支持和保护作用，全透性。' },
  { id: 'membrane', label: '细胞膜', fx: 0.164, fy: 0.545, fz: 0.9, desc: '紧贴细胞壁内侧，控制物质进出细胞，具选择透过性。' },
  { id: 'nucleus', label: '细胞核', fx: 0.517, fy: 0.828, fz: 0.315, desc: '遗传信息库，是细胞代谢与遗传的控制中心。' },
  { id: 'vacuole', label: '液泡', fx: 0.55, fy: 0.925, fz: 0.808, desc: '成熟植物细胞有中央大液泡，内含细胞液，调节细胞内的环境，使细胞保持坚挺。' },
  { id: 'chloroplast', label: '叶绿体', fx: 0.278, fy: 0.574, fz: 0.89, desc: '光合作用的场所，是植物细胞的“养料制造车间”和“能量转换站”；具双层膜，含基粒和基质。' },
  { id: 'er', label: '内质网', fx: 0.435, fy: 0.651, fz: 0.481, desc: '蛋白质等大分子物质的合成、加工场所和运输通道。' },
  { id: 'golgi', label: '高尔基体', fx: 0.823, fy: 0.701, fz: 0.65, desc: '对来自内质网的蛋白质进行加工、分类和包装；在植物细胞中还与细胞壁的形成有关。' },
  { id: 'ribosome', label: '核糖体', fx: 0.399, fy: 0.837, fz: 0.648, desc: '合成蛋白质的场所。' }
]
const chloroplastParts = [
  { id: 'outer', label: '外膜', fx: 0.532, fy: 0.13, fz: 0.93, desc: '叶绿体最外层膜，通透性大。' },
  { id: 'inner', label: '内膜', fx: 0.511, fy: 0.863, fz: 0.49, desc: '选择透过性强，控制物质进出叶绿体。' },
  { id: 'granum', label: '基粒', fx: 0.425, fy: 0.412, fz: 0.9, desc: '由许多类囊体堆叠而成，扩大了膜面积；光反应在类囊体薄膜上进行。' },
  { id: 'thylakoid', label: '类囊体薄膜', fx: 0.41, fy: 0.536, fz: 0.83, desc: '分布着光合色素和光反应所需的酶，是光反应的场所；水的光解与 ATP 合成在此进行。' },
  { id: 'stroma', label: '基质', fx: 0.661, fy: 0.672, fz: 0.55, desc: '含有暗反应所需的酶、少量 DNA 和核糖体，是暗反应（卡尔文循环）的场所。' },
  { id: 'lamella', label: '基质片层', fx: 0.284, fy: 0.478, fz: 0.78, desc: '连接相邻基粒的类囊体，使各基粒的类囊体腔相通。' }
]
const mitoParts = [
  { id: 'outer', label: '外膜', fx: 0.61, fy: 0.647, fz: 0.99, desc: '平滑，通透性较大。' },
  { id: 'inner', label: '内膜', fx: 0.447, fy: 0.88, fz: 0.6, desc: '向内折叠形成嵴，上面分布着有氧呼吸第三阶段所需的酶和 ATP 合酶。' },
  { id: 'cristae', label: '嵴', fx: 0.364, fy: 0.663, fz: 0.41, desc: '内膜向内折叠形成的结构，大大增加了内膜面积，是附着有氧呼吸酶的场所。' },
  { id: 'matrix', label: '基质', fx: 0.47, fy: 0.80, fz: 0.95, desc: '含有有氧呼吸第二阶段所需的酶、少量 DNA 和核糖体。' },
  { id: 'inter', label: '膜间隙', fx: 0.114, fy: 0.89, fz: 0.47, desc: '内外膜之间的腔隙，H⁺ 在此积累形成跨膜浓度梯度。' }
]
const membraneParts = [
  { id: 'bilayer', label: '磷脂双分子层', fx: 0.359, fy: 0.361, fz: 0.84, desc: '细胞膜的基本支架，由两层磷脂分子构成，亲水头部朝向膜两侧，疏水尾部相对排列在膜内部。' },
  { id: 'head', label: '亲水头部', fx: 0.194, fy: 0.613, fz: 0.88, desc: '磷脂分子的亲水头部朝向膜两侧的水环境（细胞外液和细胞质基质），与水的亲和力强。' },
  { id: 'tail', label: '疏水尾部', fx: 0.428, fy: 0.417, fz: 0.85, desc: '两个脂肪酸链构成的疏水尾部相对排列在膜内部，形成疏水核心，水溶性分子不能自由通过。' },
  { id: 'protein', label: '膜蛋白', fx: 0.603, fy: 0.642, fz: 0.88, desc: '镶嵌、贯穿或附着在磷脂双分子层上，起运输、催化、识别等作用。' },
  { id: 'glyco', label: '糖蛋白', fx: 0.312, fy: 0.907, fz: 0.48, desc: '多糖链与膜蛋白结合形成糖蛋白（糖被），分布在细胞膜外侧，与细胞识别、免疫等有关。' }
]

const PAGES = [
  {
    file: 'pig-model.html', title: '猪外貌与体尺 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Pig”。点击「体尺测量」显示体高、体长、胸围三条测量示意线：体高＝鬐甲最高点到地面；体长＝肩端前缘到坐骨结节后缘；胸围＝肩胛后缘绕胸部一周。测量线为示意，品种特征以教材为准。',
    scripts: ['pig'],
    cfg: {
      normalize: 1.7, camDist: 3.05, baseY: -0.32, baseX: -0.06, defaultView: 'obl', views: ANIMAL_VIEWS,
      variants: [{
        tab: '猪 · 外貌部位', var: 'AGR_MODEL_PIG', name: '猪', sub: '外貌部位与体尺 · 3D 模型',
        intro: '猪的外貌鉴定按部位观察：头、耳、鼻端（鼻镜）、鬐甲、背腰、尻、胸、腹、四肢和尾。肉用型猪要求体躯呈长方形，背腰宽平，尻部长而平，大腿丰满，四肢端正结实。',
        parts: pigParts,
        ruler: {
          height: { x: 0.37, top: 0.835, z: 0.93 },
          length: { x1: 0.17, y1: 0.6, x2: 0.935, y2: 0.585, z: 0.93 },
          girth: { x: 0.3, cy: 0.585, ry: 0.25, rz: 0.46 },
          legendTitle: '体高 · 体长 · 胸围', legend: RULER_LEGEND,
          tags: [
            { cls: 'h', text: '体高', x: 0.45, y: 0.9, z: 0.9 },
            { cls: 'l', text: '体长', x: 0.58, y: 1.0, z: 0.9 },
            { cls: 'c', text: '胸围', x: 0.06, y: 0.25, z: 0.9 }
          ]
        }
      }]
    }
  },
  {
    file: 'sheep-model.html', title: '绵羊外貌与体尺 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Sheep”。点击「体尺测量」显示体高、体长、胸围三条测量示意线：体高＝鬐甲最高点到地面；体长＝肩端前缘到坐骨结节后缘；胸围＝肩胛后缘绕胸部一周。模型为黑脸绵羊，部位划分以教材为准。',
    scripts: ['sheep'],
    cfg: {
      normalize: 1.7, camDist: 3.05, baseY: -0.32, baseX: -0.06, defaultView: 'obl', views: ANIMAL_VIEWS,
      variants: [{
        tab: '绵羊 · 外貌部位', var: 'AGR_MODEL_SHEEP', name: '绵羊', sub: '外貌部位与体尺 · 3D 模型',
        intro: '家畜外貌鉴定按部位观察：头、颈、鬐甲、背、腰、尻、胸、腹、四肢和尾。体尺测量常用体高、体长、胸围三项，用来估算体重与评估发育。',
        parts: sheepParts,
        ruler: {
          height: { x: 0.34, top: 0.83, z: 0.93 },
          length: { x1: 0.19, y1: 0.6, x2: 0.955, y2: 0.585, z: 0.93 },
          girth: { x: 0.29, cy: 0.59, ry: 0.25, rz: 0.45 },
          legendTitle: '体高 · 体长 · 胸围', legend: RULER_LEGEND,
          tags: [
            { cls: 'h', text: '体高', x: 0.45, y: 0.9, z: 0.9 },
            { cls: 'l', text: '体长', x: 0.57, y: 1.0, z: 0.9 },
            { cls: 'c', text: '胸围', x: 0.06, y: 0.26, z: 0.9 }
          ]
        }
      }]
    }
  },
  {
    file: 'cow-model.html', title: '奶牛外貌与体尺 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Holstein Cow”。点击「体尺测量」显示体高、体长、胸围三条测量示意线：体高＝鬐甲最高点到地面；体长＝肩端前缘到坐骨结节后缘；胸围＝肩胛后缘绕胸部一周。',
    scripts: ['cow'],
    cfg: {
      normalize: 1.7, camDist: 3.05, baseY: -0.32, baseX: -0.06, defaultView: 'obl', views: ANIMAL_VIEWS,
      variants: [{
        tab: '奶牛 · 外貌部位', var: 'AGR_MODEL_COW', name: '奶牛', sub: '外貌部位与体尺 · 3D 模型',
        intro: '荷斯坦奶牛外貌鉴定重在乳用特征：头清秀、颈薄而长、胸部宽深、背腰平直、尻长宽平、乳房发达、四肢端正。体尺同样常用体高、体长、胸围三项。',
        parts: cowParts,
        ruler: {
          height: { x: 0.36, top: 0.85, z: 0.93 },
          length: { x1: 0.17, y1: 0.62, x2: 0.925, y2: 0.57, z: 0.93 },
          girth: { x: 0.33, cy: 0.57, ry: 0.28, rz: 0.45 },
          legendTitle: '体高 · 体长 · 胸围', legend: RULER_LEGEND,
          tags: [
            { cls: 'h', text: '体高', x: 0.44, y: 0.91, z: 0.9 },
            { cls: 'l', text: '体长', x: 0.57, y: 1.0, z: 0.9 },
            { cls: 'c', text: '胸围', x: 0.06, y: 0.26, z: 0.9 }
          ]
        }
      }]
    }
  },
  {
    file: 'chicken-model.html', title: '鸡外貌部位 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Chicken”。点击部位的序号圆点看该部位的位置与鉴定要点；羽色为褐色蛋鸡，品种特征以教材为准。',
    scripts: ['chicken'],
    cfg: {
      normalize: 1.25, camDist: 3.05, baseY: -0.32, baseX: -0.06, defaultView: 'obl', views: ANIMAL_VIEWS,
      variants: [{
        tab: '鸡 · 外貌部位', var: 'AGR_MODEL_CHICKEN', name: '鸡', sub: '外貌部位 · 3D 模型',
        intro: '家禽外貌鉴定以鸡为例：头部有冠、喙、肉髯；躯干部有胸、背、翅、尾；体表被羽。健康鸡冠色鲜红、喙短而硬、胸宽深、尾羽发达。',
        parts: chickenParts
      }]
    }
  },
  {
    file: 'duck-model.html', title: '鸭外貌部位 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Mallard Duck”。点击部位的序号圆点看该部位的位置与鉴定要点；模型为绿头鸭公鸭。',
    scripts: ['duck'],
    cfg: {
      normalize: 1.25, camDist: 3.05, baseY: -0.32, baseX: -0.06, defaultView: 'obl', views: ANIMAL_VIEWS,
      variants: [{
        tab: '鸭 · 外貌部位', var: 'AGR_MODEL_DUCK', name: '鸭', sub: '外貌部位 · 3D 模型',
        intro: '鸭体呈船形，头大而圆，喙宽平而扁，颈较长，胸深，腹宽，尾短，腿短而靠后，脚具蹼，善游水。',
        parts: duckParts
      }]
    }
  },
  {
    file: 'animal-cell.html', title: '动物细胞 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Human Cell”，已做纵剖显示内部结构。点击序号圆点或右侧词条看各结构的位置与功能；细胞器大小为示意。',
    scripts: ['animalcell'],
    cfg: {
      normalize: 1.7, camDist: 2.95, baseY: 0, baseX: -0.2, defaultView: 'front', views: CELL_VIEWS, sway: 0.22, rotY: 0,
      variants: [{
        tab: '动物细胞 · 亚显微结构', var: 'AGR_MODEL_ANIMALCELL', name: '动物细胞', sub: '亚显微结构 · 3D 模型',
        intro: '动物细胞由细胞膜、细胞质和细胞核构成；细胞质中有线粒体、内质网、高尔基体、核糖体、溶酶体等结构。',
        parts: animalCellParts
      }]
    }
  },
  {
    file: 'plant-cell.html', title: '植物细胞 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Plant Cell”，已做剖切显示内部结构。点击序号圆点或右侧词条看各结构的位置与功能；细胞器大小为示意。',
    scripts: ['plantcell'],
    cfg: {
      normalize: 1.7, camDist: 2.95, baseY: -0.45, baseX: 0.95, defaultView: 'front', views: TOPCUT_VIEWS, sway: 0.2, rotY: 0,
      variants: [{
        tab: '植物细胞 · 亚显微结构', var: 'AGR_MODEL_PLANTCELL', name: '植物细胞', sub: '亚显微结构 · 3D 模型',
        intro: '植物细胞由细胞壁、细胞膜、细胞质和细胞核构成；细胞质中有中央大液泡、叶绿体、线粒体、内质网、高尔基体、核糖体等。',
        parts: plantCellParts
      }]
    }
  },
  {
    file: 'chloroplast-model.html', title: '叶绿体 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Chloroplast”，剖面显示基粒与类囊体。点击序号圆点或右侧词条看各结构的位置与功能。',
    scripts: ['chloroplast'],
    cfg: {
      normalize: 1.7, camDist: 2.95, baseY: 0, baseX: -0.35, defaultView: 'front', views: CELL_VIEWS, sway: 0.2, rotY: 0,
      variants: [{
        tab: '叶绿体 · 结构', var: 'AGR_MODEL_CHLOROPLAST', name: '叶绿体', sub: '结构 · 3D 模型',
        intro: '叶绿体是光合作用的场所，具双层膜，内有基粒（由类囊体堆叠而成）和基质；类囊体薄膜上进行光反应，基质中进行暗反应。',
        parts: chloroplastParts
      }]
    }
  },
  {
    file: 'mitochondria-model.html', title: '线粒体 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Mitochondria”，纵剖显示内膜折叠形成的嵴。点击序号圆点或右侧词条看各结构的位置与功能。',
    scripts: ['mitochondria'],
    cfg: {
      normalize: 1.7, camDist: 2.95, baseY: -0.35, baseX: 0.9, defaultView: 'front', views: TOPCUT_VIEWS, sway: 0.2, rotY: 0,
      variants: [{
        tab: '线粒体 · 结构', var: 'AGR_MODEL_MITOCHONDRIA', name: '线粒体', sub: '结构 · 3D 模型',
        intro: '线粒体是有氧呼吸的主要场所，具双层膜；内膜向内折叠形成嵴，内膜上分布着与有氧呼吸有关的酶，基质中含有少量 DNA 和核糖体。',
        parts: mitoParts
      }]
    }
  },
  {
    file: 'membrane-model.html', title: '细胞膜流动镶嵌模型 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Cell Membrane Model”，按流动镶嵌模型示意磷脂双分子层、膜蛋白与糖被。点击序号圆点或右侧词条看各结构的功能。',
    scripts: ['membrane'],
    cfg: {
      normalize: 1.7, camDist: 2.95, baseY: 0, baseX: -0.3, defaultView: 'front', views: CELL_VIEWS, sway: 0.2, rotY: 0,
      variants: [{
        tab: '细胞膜 · 流动镶嵌模型', var: 'AGR_MODEL_MEMBRANE', name: '细胞膜', sub: '流动镶嵌模型 · 3D 模型',
        intro: '细胞膜主要由磷脂双分子层和蛋白质组成，磷脂双分子层是基本支架，蛋白质镶嵌、贯穿或附着其中；细胞膜外表面的糖蛋白与细胞识别有关。',
        parts: membraneParts
      }]
    }
  },
  {
    file: 'crop-growth.html', title: '作物生长阶段 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Soybean Crop Growth / Corn Crop Stages / Wheat Crop Stages”。每幅模型从左到右展示同一作物由苗期到成熟的四个生育时期；点击圆点或词条看各时期特征。',
    scripts: ['soybean', 'cornstages', 'wheatstages'],
    cfg: {
      normalize: 1.62, camDist: 1.95, baseY: 0.0, baseX: -0.12, defaultView: 'obl', sway: 0.1, camY: 0.03,
      views: [
        { id: 'obl', label: '斜视', y: -0.12, x: -0.14, auto: true },
        { id: 'front', label: '正视', y: 0, x: 0, auto: true }
      ],
      rotY: 0,
      variants: [
        {
          tab: '大豆', var: 'AGR_MODEL_SOYBEAN', camDist: 1.62, name: '大豆', sub: 'Glycine max · 豆科 · 生育时期',
          intro: '大豆从种子萌发到成熟经历出苗、幼苗生长、开花结荚、鼓粒成熟四个阶段。大豆是双子叶植物，种子无胚乳，子叶储藏营养。',
          parts: [
            { id: 's1', label: '种子萌发', fx: 0.045, fy: 0.12, fz: 0.5, desc: '种子吸水膨胀，胚根突破种皮向下生长，胚轴伸长把子叶带出地面（子叶出土型萌发）。' },
            { id: 's2', label: '幼苗期', fx: 0.29, fy: 0.2, fz: 0.5, desc: '子叶展开变绿，第一对真叶（单叶）展开，根系形成根瘤，进入共生固氮。' },
            { id: 's3', label: '开花结荚期', fx: 0.58, fy: 0.45, fz: 0.5, desc: '现蕾开花、结荚，营养生长与生殖生长并进，是产量形成的关键期，需水肥最多。' },
            { id: 's4', label: '成熟期', fx: 0.853, fy: 0.55, fz: 0.5, desc: '叶片变黄脱落，豆荚变干，籽粒鼓圆成熟，可收获。' }
          ]
        },
        {
          tab: '玉米', var: 'AGR_MODEL_CORNSTAGES', camDist: 3.05, name: '玉米', sub: 'Zea mays · 禾本科 · 生育时期',
          intro: '玉米从苗期到成熟经历三叶期、拔节期、抽雄吐丝期、灌浆成熟期。玉米是单子叶植物，种子有胚乳。',
          parts: [
            { id: 's1', label: '三叶期', fx: 0.05, fy: 0.12, fz: 0.5, desc: '出苗后长出三片可见叶，幼苗由胚乳营养转为自养，根系开始扩展。' },
            { id: 's2', label: '拔节期', fx: 0.28, fy: 0.12, fz: 0.5, desc: '茎节间开始伸长，生长加快，进入穗分化；需追施拔节肥。' },
            { id: 's3', label: '抽雄吐丝期', fx: 0.6, fy: 0.38, fz: 0.5, desc: '雄穗抽出散粉，雌穗吐丝受粉；此期对水分最敏感，是需水临界期。' },
            { id: 's4', label: '成熟期', fx: 0.88, fy: 0.62, fz: 0.5, desc: '籽粒灌浆后乳线消失、黑层出现，果穗成熟，可收获。' }
          ]
        },
        {
          tab: '小麦', var: 'AGR_MODEL_WHEATSTAGES', camDist: 1.75, name: '小麦', sub: 'Triticum aestivum · 禾本科 · 生育时期',
          intro: '小麦从出苗到成熟经历出苗、分蘖、拔节抽穗、开花灌浆成熟四个阶段。',
          parts: [
            { id: 's1', label: '出苗期', fx: 0.05, fy: 0.1, fz: 0.5, desc: '种子萌发后第一片真叶露出地面并达到一定长度。' },
            { id: 's2', label: '分蘖期', fx: 0.28, fy: 0.18, fz: 0.5, desc: '茎基部分蘖节长出分蘖，形成有效分蘖；是决定穗数的关键时期。' },
            { id: 's3', label: '抽穗期', fx: 0.59, fy: 0.36, fz: 0.5, desc: '麦穗从旗叶鞘中抽出，随后开花授粉。' },
            { id: 's4', label: '成熟期', fx: 0.86, fy: 0.42, fz: 0.5, desc: '籽粒灌浆后进入蜡熟、完熟，植株变黄，可收获。' }
          ]
        }
      ]
    }
  }
]

const outDir = path.join(__dirname, '..', 'public', 'interactive')
for (const p of PAGES) {
  fs.writeFileSync(path.join(outDir, p.file), HTML(p), 'utf8')
  console.log('wrote', p.file)
}