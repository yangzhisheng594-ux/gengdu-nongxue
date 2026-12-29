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
    box-shadow: 0 2px 6px rgba(22, 35, 63, .28); transition: background .15s ease;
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
<p class="hint">写实 3D 模型（CC0 · Grab3D）· 拖动旋转 · 双击复位</p>
<script src="./vendor/three.bundle.js?v=20261229"></script>
<script>window.AGR_PAGE = ${JSON.stringify(p.cfg, null, 2).replace(/</g, '\\u003c')};</script>
<script src="./vendor/agri-viewer.js?v=20261229"></script>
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
// 微观/植物器官：默认正视，可切俯视与斜视
const OBJECT_VIEWS = [
  { id: 'front', label: '正视', y: 0, x: 0, auto: true },
  { id: 'top', label: '俯视', y: 0, x: 1.05, auto: false },
  { id: 'obl', label: '斜视', y: -0.38, x: 0.32, auto: true }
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

// —— 二期：作物生育时期（8 种，自动按 *_stageN 节点取锚点）——
const crop2Variants = [
  {
    tab: '水稻', var: 'AGR_MODEL_RICE', autoStages: true, name: '水稻', sub: 'Oryza sativa · 禾本科 · 生育时期',
    intro: '水稻从种子萌发到成熟经历幼苗期、分蘖期、抽穗扬花期和灌浆成熟期。水稻是单子叶植物，须根系，分蘖是决定穗数的基础。',
    parts: [
      { id: 's1', label: '幼苗期', desc: '种子萌发后胚芽鞘、不完全叶和真叶依次长出；三叶期后胚乳养分耗尽，植株由异养转为自养。' },
      { id: 's2', label: '分蘖期', desc: '茎基部分蘖节上的腋芽长成分蘖，是决定有效穗数的关键期；生产上浅水促蘖、够苗晒田控制无效分蘖。' },
      { id: 's3', label: '抽穗扬花期', desc: '幼穗分化完成后稻穗抽出并开花授粉，对温度和水份最敏感，高温或低温都会降低结实率。' },
      { id: 's4', label: '灌浆成熟期', desc: '光合产物向籽粒转运，经乳熟、蜡熟到完熟，籽粒变黄变硬即可收获。' }
    ]
  },
  {
    tab: '棉花', var: 'AGR_MODEL_COTTON', autoStages: true, name: '棉花', sub: 'Gossypium hirsutum · 锦葵科 · 生育时期',
    intro: '棉花从出苗到吐絮经历苗期、现蕾期、花铃期和吐絮期。棉花是双子叶植物，子叶出土，具有无限生长习性。',
    parts: [
      { id: 's1', label: '苗期', desc: '子叶出土展开，真叶互生；苗期以扎根、蹲苗为主，注意防治立枯病、炭疽病。' },
      { id: 's2', label: '现蕾期', desc: '主茎叶腋出现花蕾（蕾），进入营养生长与生殖生长并进阶段，需水需肥量逐渐增加。' },
      { id: 's3', label: '花铃期', desc: '开花结铃，是对水肥需求的高峰期，也是决定产量和品质的关键期；需整枝、打顶、控徒长。' },
      { id: 's4', label: '吐絮期', desc: '棉铃成熟开裂，籽棉外露即为吐絮，分批采收；此期要求晴朗少雨，防烂铃。' }
    ]
  },
  {
    tab: '甘蔗', var: 'AGR_MODEL_SUGARCANE', autoStages: true, name: '甘蔗', sub: 'Saccharum officinarum · 禾本科 · 生育时期',
    intro: '甘蔗以种茎无性繁殖，经历萌芽期、分蘖期、伸长期和成熟期。甘蔗是 C4 作物，茎秆节间储藏蔗糖。',
    parts: [
      { id: 's1', label: '萌芽期', desc: '种茎上的蔗芽吸水萌发，根点长出胚根；需温暖湿润、土壤疏松，是保证出苗整齐的基础。' },
      { id: 's2', label: '分蘖期', desc: '幼苗基部节上的芽抽生分蘖，是决定有效茎数的关键期，需充足光照与养分。' },
      { id: 's3', label: '伸长期', desc: '茎秆节间迅速伸长增粗，是产量形成核心期，需水需肥最多，应结合培土重施追肥。' },
      { id: 's4', label: '成熟期', desc: '茎秆糖分积累、叶片渐黄，适时砍收；收获过晚糖分下降。' }
    ]
  },
  {
    tab: '马铃薯', var: 'AGR_MODEL_POTATO', autoStages: true, name: '马铃薯', sub: 'Solanum tuberosum · 茄科 · 生育时期',
    intro: '马铃薯以块茎繁殖，经历芽期、苗期、块茎形成期和块茎膨大成熟期。食用部分为地下匍匐茎顶端膨大形成的块茎。',
    parts: [
      { id: 's1', label: '芽期', desc: '种薯块茎上的芽萌发，基部产生不定根；生产上常切块消毒、催芽后播种。' },
      { id: 's2', label: '苗期', desc: '幼苗出土，真叶展开，茎叶与根系快速生长，为后期块茎膨大奠定基础。' },
      { id: 's3', label: '块茎形成期', desc: '地上部现蕾开花，地下匍匐茎顶端膨大形成小块茎，是决定结薯数的关键期。' },
      { id: 's4', label: '块茎膨大成熟期', desc: '块茎迅速膨大、淀粉积累，地上部逐渐枯黄时即可收获。' }
    ]
  },
  {
    tab: '番茄', var: 'AGR_MODEL_TOMATO', autoStages: true, name: '番茄', sub: 'Solanum lycopersicum · 茄科 · 生育时期',
    intro: '番茄经历苗期、开花期、结果期和成熟期。番茄多为自花授粉，果实为浆果，需搭架整枝。',
    parts: [
      { id: 's1', label: '苗期', desc: '种子萌发，子叶展开，真叶依次发生，根系与茎叶建成；壮苗是高产的基础。' },
      { id: 's2', label: '开花期', desc: '现蕾开花，以自花授粉为主；温度过高（>35℃）或过低都会影响授粉与坐果。' },
      { id: 's3', label: '结果期', desc: '坐果后果实迅速膨大，营养生长与生殖生长并进；需搭架、打杈并重施水肥。' },
      { id: 's4', label: '成熟期', desc: '果实由绿熟、转色到红熟，色素与糖分积累，分批采收。' }
    ]
  },
  {
    tab: '向日葵', var: 'AGR_MODEL_SUNFLOWER', autoStages: true, name: '向日葵', sub: 'Helianthus annuus · 菊科 · 生育时期',
    intro: '向日葵经历苗期、现蕾期、开花期和成熟期。头状花序由舌状花（边缘）和管状花（盘心）组成，属异花授粉作物。',
    parts: [
      { id: 's1', label: '苗期', desc: '子叶出土，真叶依次长出，茎秆与根系生长；需及时间苗、定苗、中耕除草。' },
      { id: 's2', label: '现蕾期', desc: '顶端出现花蕾，茎秆迅速伸长，需水需肥增多，是追肥的关键期。' },
      { id: 's3', label: '开花期', desc: '头状花序开放，边缘舌状花先开、盘心管状花后开；主要靠昆虫传粉，人工辅助授粉可提高结实率。' },
      { id: 's4', label: '成熟期', desc: '花盘下垂，瘦果（籽粒）变硬变黑，鳞片变黄，即可收获。' }
    ]
  },
  {
    tab: '西瓜', var: 'AGR_MODEL_WATERMELON', autoStages: true, name: '西瓜', sub: 'Citrullus lanatus · 葫芦科 · 生育时期',
    intro: '西瓜经历苗期、伸蔓期、开花坐果期和膨瓜成熟期。西瓜雌雄异花同株，靠昆虫或人工授粉坐果。',
    parts: [
      { id: 's1', label: '苗期', desc: '种子萌发、子叶出土，真叶展开，根系建成，为伸蔓打下基础。' },
      { id: 's2', label: '伸蔓期', desc: '主蔓伸长并抽生侧蔓，需整枝、压蔓；水肥要适量，防止徒长。' },
      { id: 's3', label: '开花坐果期', desc: '雌花、雄花先后开放，需昆虫或人工辅助授粉；一般选留主蔓第 2～3 朵雌花坐果。' },
      { id: 's4', label: '膨瓜成熟期', desc: '果实迅速膨大后定形，糖分积累，果皮花纹清晰、卷须枯萎时采收。' }
    ]
  },
  {
    tab: '草莓', var: 'AGR_MODEL_STRAWBERRY', autoStages: true, name: '草莓', sub: 'Fragaria × ananassa · 蔷薇科 · 生育时期',
    intro: '草莓经历缓苗期、现蕾开花期、结果期和成熟期。食用部分是由花托膨大形成的聚合果，表面小粒为瘦果。',
    parts: [
      { id: 's1', label: '缓苗苗期', desc: '定植后长出新根和新叶；母株可抽生匍匐茎繁育苗。' },
      { id: 's2', label: '现蕾开花期', desc: '顶花序现蕾开花，草莓以自花授粉为主；温度过高或过低会降低授粉率，需疏花疏果。' },
      { id: 's3', label: '结果期', desc: '果实绿色期迅速膨大，需摘除老叶和多余匍匐茎，集中养分供应果实。' },
      { id: 's4', label: '成熟期', desc: '果实由绿转白再转红，果肉软化、糖分积累，分批采收。' }
    ]
  }
]

// —— 二期：植物器官（叶 / 郁金香 / 橡子 / 松果）——
const leafParts = [
  { id: 'blade', label: '叶片', fx: 0.761, fy: 0.257, fz: 0.289, desc: '叶片（叶身）扁平而薄，增大受光面积，是光合作用和蒸腾作用的主要场所。' },
  { id: 'vein', label: '叶脉', fx: 0.687, fy: 0.162, fz: 0.364, desc: '叶片中的维管束及其周围组织；主脉、侧脉分级分支，输导水分和无机盐（导管）以及有机物（筛管），并使叶片展开。' },
  { id: 'tip', label: '叶尖', fx: 0.79, fy: 0.697, fz: 0.189, desc: '叶片顶端，有渐尖、尾尖、钝圆、凹缺等类型，是叶的形态描述与植物识别的依据之一。' },
  { id: 'margin', label: '叶缘', fx: 0.977, fy: 0.849, fz: 0.336, desc: '叶片边缘；全缘、锯齿状、掌状裂（如图中枫叶）等形态是植物分类的重要特征。' }
]
const tulipParts = [
  { id: 'flower', label: '花', fx: 0.615, fy: 0.91, fz: 0.655, desc: '郁金香花单生茎顶；花被片 6 枚排成两轮（外轮 3、内轮 3），雄蕊 6 枚，雌蕊 1 枚、子房上位。' },
  { id: 'stem', label: '花茎', fx: 0.64, fy: 0.371, fz: 0.646, desc: '花茎圆柱形、直立，表面被蜡质白粉；切花生产要求花茎挺直、长度一致。' },
  { id: 'leaf', label: '叶', fx: 0.495, fy: 0.126, fz: 0.68, desc: '叶基生，带状至披针形，肉质，表面被蜡质白粉呈灰绿色，基部鞘状抱茎。' }
]
const acornParts = [
  { id: 'nut', label: '坚果（橡子）', fx: 0.875, fy: 0.484, fz: 0.449, desc: '坚果是干果的一种，果皮坚硬、不开裂，内含一粒种子；橡子富含淀粉。' },
  { id: 'cupule', label: '壳斗', fx: 0.957, fy: 0.843, fz: 0.364, desc: '壳斗（杯状总苞）由总苞发育而成，包被坚果基部；是壳斗科（栎属、栗属等）的重要识别特征。' },
  { id: 'scar', label: '果脐', fx: 0.896, fy: 0.712, fz: 0.419, desc: '坚果基部与壳斗相连处的疤痕，称果脐；壳斗脱落后留下圆形着生痕。' },
  { id: 'cupwall', label: '壳斗外壁', fx: 0.624, fy: 0.887, fz: 0.67, desc: '壳斗外壁由覆瓦状排列的鳞片（苞片）构成，鳞片的排列与形态是壳斗分类的依据之一。' }
]
const pineconeParts = [
  { id: 'cone', label: '球果', fx: 0.216, fy: 0.898, fz: 0.84, desc: '松科植物的雌球果（球花受精后发育而成）由多数种鳞螺旋排列在球果轴上组成；成熟时种鳞张开，散出带翅种子。' },
  { id: 'scale', label: '种鳞', fx: 0.195, fy: 0.557, fz: 0.961, desc: '种鳞木质，种子着生于种鳞腹面（近轴面）基部；成熟时种鳞开张，种子脱出。' },
  { id: 'shield', label: '鳞盾', fx: 0.232, fy: 0.684, fz: 0.858, desc: '种鳞顶端露出球果表面的部分，膨大加厚成菱形或多角形的鳞盾；鳞盾中央的突起为鳞脐。' },
  { id: 'base', label: '球果基部', fx: 0.183, fy: 0.158, fz: 0.864, desc: '球果基部较窄，借短柄着生于枝上，与球果近轴端相连。' }
]

// —— 二期：微生物与分子（细菌 / 病毒 / 原核细胞 / DNA / 蛋白质 / 神经元 / 血细胞）——
const bacteriaParts = [
  { id: 'body', label: '菌体', fx: 0.601, fy: 0.48, fz: 0.675, desc: '细菌是单细胞原核生物；基本结构包括细胞壁、细胞膜、细胞质和拟核，无成形的细胞核。' },
  { id: 'flagella', label: '鞭毛', fx: 0.392, fy: 0.259, fz: 0.998, desc: '由鞭毛蛋白构成的丝状运动器官，使细菌能在液体中游动；并非所有细菌都有鞭毛。' },
  { id: 'cut', label: '剖面', fx: 0.335, fy: 0.433, fz: 0.682, desc: '剖开处示细胞质与拟核：拟核是环状 DNA 分子所在的区域，无核膜包被；细胞质中含核糖体。' },
  { id: 'surface', label: '细胞壁', fx: 0.156, fy: 0.38, fz: 0.633, desc: '细胞壁主要成分为肽聚糖，起支持和保护作用；部分细菌外有荚膜，能抵抗吞噬、与致病性有关。' }
]
const virusParts = [
  { id: 'spike', label: '刺突糖蛋白', fx: 0.581, fy: 0.838, fz: 0.714, desc: '囊膜表面的糖蛋白突起，能特异性识别并结合宿主细胞膜上的受体，决定病毒的宿主范围和组织嗜性。' },
  { id: 'membrane', label: '包膜', fx: 0.374, fy: 0.572, fz: 0.87, desc: '包膜（脂质双层）主要来自宿主细胞膜，在病毒出芽释放时获得，其上嵌有病毒编码的糖蛋白；有包膜的病毒对酒精、乙醚等脂溶剂较敏感。' },
  { id: 'virion', label: '病毒体', fx: 0.604, fy: 0.46, fz: 0.883, desc: '一个完整、有感染性的病毒颗粒；内部为核衣壳（蛋白质衣壳包裹 DNA 或 RNA），无包膜病毒即为核衣壳。' }
]
const prokaryoticParts = [
  { id: 'nucleoid', label: '拟核', fx: 0.504, fy: 0.799, fz: 0.657, desc: '细菌的遗传物质为一条环状 DNA，集中在细胞中部区域，称拟核；没有核膜和核仁，这是原核细胞与真核细胞最主要的区别。' },
  { id: 'ribosome', label: '核糖体', fx: 0.462, fy: 0.623, fz: 0.606, desc: '原核细胞唯一的细胞器，是合成蛋白质的场所（70S 核糖体），游离于细胞质中。' },
  { id: 'wall', label: '细胞壁', fx: 0.719, fy: 0.803, fz: 0.621, desc: '细胞壁主要成分为肽聚糖，具有支持和保护作用；外覆的荚膜与致病性、抗原性有关。' },
  { id: 'flagella', label: '鞭毛', fx: 0.474, fy: 0.358, fz: 0.63, desc: '由鞭毛蛋白螺旋排列而成的运动器官，使细菌能趋向营养物或避开有害物质。' }
]
const dnaParts = [
  { id: 'backbone', label: '基本骨架', fx: 0.29, fy: 0.922, fz: 0.34, desc: '两条链由脱氧核糖和磷酸交替连接而成，排列在外侧，构成 DNA 分子的基本骨架。' },
  { id: 'basepair', label: '碱基对', fx: 0.669, fy: 0.555, fz: 0.97, desc: '碱基位于双螺旋内侧，遵循 A—T、G—C 互补配对原则，通过氢键相连（A—T 两个氢键，G—C 三个氢键）。' },
  { id: 'helix', label: '双螺旋结构', fx: 0.818, fy: 0.458, fz: 0.276, desc: '两条脱氧核苷酸链反向平行盘旋成规则的双螺旋；直径约 2 nm，螺距约 3.4 nm。' },
  { id: 'nucleotide', label: '脱氧核苷酸', fx: 0.81, fy: 0.721, fz: 0.458, desc: 'DNA 的基本组成单位，由一分子脱氧核糖、一分子磷酸和一分子含氮碱基组成，共有 4 种。' }
]
const proteinParts = [
  { id: 'helix', label: 'α-螺旋', fx: 0.763, fy: 0.67, fz: 0.889, desc: '多肽链盘绕而成的右手螺旋，是蛋白质二级结构的一种常见形式，靠肽键之间的氢键维系。' },
  { id: 'sheet', label: 'β-折叠', fx: 0.389, fy: 0.699, fz: 0.458, desc: '多肽链的肽平面折叠成锯齿状片层结构，链间以氢键相连，也是常见的二级结构。' },
  { id: 'loop', label: '无规卷曲', fx: 0.16, fy: 0.34, fz: 0.054, desc: '连接 α-螺旋与 β-折叠的结构，赋予蛋白质柔韧性，常构成酶的活性部位或结合部位。' }
]
const neuronParts = [
  { id: 'dendrite', label: '树突', fx: 0.13, fy: 0.805, fz: 0.481, desc: '从胞体发出的树枝状分支，接收其他神经元传来的信号并向胞体传导（传入）。' },
  { id: 'soma', label: '胞体', fx: 0.357, fy: 0.523, fz: 0.436, desc: '神经元的代谢和营养中心，含细胞核；树突和轴突均由胞体发出。' },
  { id: 'myelin', label: '髓鞘', fx: 0.61, fy: 0.6, fz: 0.737, desc: '包裹轴突的鞘状结构，由神经胶质细胞（外周神经系统为施万细胞）形成；具绝缘作用，使兴奋以跳跃式传导，加快传导速度。' },
  { id: 'terminal', label: '轴突末梢', fx: 0.907, fy: 0.73, fz: 0.79, desc: '轴突末端的分支，末端膨大形成突触小体，内含突触小泡，能把兴奋传向下一个神经元或效应器。' }
]
const bloodcellsParts = [
  { id: 'rbc', label: '红细胞', fx: 0.445, fy: 0.246, fz: 0.842, desc: '成熟红细胞无细胞核和众多细胞器，呈双凹圆盘形，内含血红蛋白，主要功能是运输 O₂ 和部分 CO₂。' },
  { id: 'wbc', label: '白细胞', fx: 0.423, fy: 0.479, fz: 0.932, desc: '有细胞核，体积较大，种类多（中性、淋巴、单核、嗜酸、嗜碱性粒细胞），参与免疫防御。' },
  { id: 'platelet', label: '血小板', fx: 0.308, fy: 0.591, fz: 0.7, desc: '由巨核细胞脱落形成的细胞质碎片，无细胞核，参与止血和凝血过程。' }
]

// —— 二期：其他畜禽（马 / 山羊 / 兔 / 驴 / 野牛 / 天鹅）——
const horseParts = [
  { id: 'head', label: '头', fx: 0.139, fy: 0.763, fz: 1.018, desc: '马头要清秀、干燥，额宽、眼大、鼻孔大，面部血管明显；口裂大小适中。' },
  { id: 'neck', label: '颈', fx: 0.322, fy: 0.702, fz: 1, desc: '颈长而斜，肌肉发达，与肩结合良好；颈薄而长多为骑乘型倾向。' },
  { id: 'withers', label: '鬐甲', fx: 0.455, fy: 0.724, fz: 0.698, desc: '鬐甲是体高测量的骨性标志，要求高出背线、宽而厚，与肩部衔接良好。' },
  { id: 'back', label: '背', fx: 0.66, fy: 0.669, fz: 0.566, desc: '背要短、宽、平直，与腰结合良好；弓背或凹背均为缺点。' },
  { id: 'rump', label: '尻', fx: 0.856, fy: 0.616, fz: 0.444, desc: '尻要长、宽、圆，肌肉丰满，与后肢发达程度和推进力相关。' },
  { id: 'chest', label: '胸', fx: 0.39, fy: 0.505, fz: 1.079, desc: '胸要宽而深，前胸突出；胸围是重要体尺指标（挽用马胸围尤大）。' },
  { id: 'belly', label: '腹', fx: 0.622, fy: 0.427, fz: 0.645, desc: '腹要充实、不下垂，腹线平直；腹围过大提示过肥或腹水。' },
  { id: 'tail', label: '尾', fx: 0.909, fy: 0.346, fz: -0.025, desc: '尾由尾椎、尾肌和尾毛组成，摆动可驱赶蚊蝇；尾毛和尾型是品种外貌特征之一。' },
  { id: 'foreleg', label: '前肢', fx: 0.386, fy: 0.234, fz: 0.891, desc: '前肢要直立、端正，肩、臂、前臂、掌、系、蹄各段比例协调，系部倾斜适度。' },
  { id: 'hindleg', label: '后肢', fx: 0.804, fy: 0.394, fz: 0.848, desc: '后肢肌肉发达，飞节角度适中，蹄质坚实；后肢是推进马匹前进的主要动力。' }
]
const goatParts = [
  { id: 'head', label: '头', fx: 0.082, fy: 0.696, fz: 0.788, desc: '山羊头呈三角形，额宽，鼻梁平直或微凹，眼大而圆，颌下有须。' },
  { id: 'horn', label: '角', fx: 0.266, fy: 0.938, fz: 0.731, desc: '山羊角多呈镰刀形向后弯曲；角的有无、长短与形状是品种特征。' },
  { id: 'neck', label: '颈', fx: 0.198, fy: 0.657, fz: 0.783, desc: '颈较长而薄，与头、肩结合良好；肉用山羊颈较短厚。' },
  { id: 'withers', label: '鬐甲', fx: 0.335, fy: 0.616, fz: 0.83, desc: '颈背交界处，略隆起；山羊鬐甲较窄。' },
  { id: 'back', label: '背', fx: 0.573, fy: 0.546, fz: 0.838, desc: '背腰平直，长而宽；背长与体躯容积和产肉性能有关。' },
  { id: 'rump', label: '尻', fx: 0.85, fy: 0.497, fz: 0.769, desc: '尻短而稍斜，是肉用山羊产肉的重要部位。' },
  { id: 'chest', label: '胸', fx: 0.295, fy: 0.442, fz: 0.932, desc: '胸宽而深，胸围大，为心肺提供充足空间。' },
  { id: 'belly', label: '腹', fx: 0.575, fy: 0.291, fz: 0.855, desc: '腹大而充实、不下垂，适应采食粗饲料（草食反刍家畜）。' },
  { id: 'tail', label: '尾', fx: 0.92, fy: 0.575, fz: 0.591, desc: '尾短小而直立（多向上翘），形态因品种而异。' },
  { id: 'leg', label: '四肢', fx: 0.349, fy: 0.078, fz: 0.728, desc: '四肢结实、端正，蹄质坚实，适于登山放牧。' }
]
const rabbitParts = [
  { id: 'head', label: '头', fx: 0.153, fy: 0.634, fz: 0.784, desc: '头小而清秀，额宽，嘴突；公兔头较粗圆，母兔头较清秀。' },
  { id: 'ear', label: '耳', fx: 0.341, fy: 0.877, fz: 0.782, desc: '耳长而大，血管明显，可灵活转动以收集声音和散热；耳长与品种有关。' },
  { id: 'eye', label: '眼', fx: 0.152, fy: 0.712, fz: 0.696, desc: '眼大而圆，位于头部两侧，单眼视野约 180°，视野广。' },
  { id: 'chest', label: '胸', fx: 0.237, fy: 0.368, fz: 0.858, desc: '胸宽而深，胸围大，说明心肺发育良好。' },
  { id: 'back', label: '背', fx: 0.56, fy: 0.369, fz: 0.889, desc: '背腰平直、宽阔，与后躯衔接良好；弓背或下凹为缺点。' },
  { id: 'hindleg', label: '后肢', fx: 0.702, fy: 0.17, fz: 0.847, desc: '后肢发达有力，善跳跃；后躯肌肉丰满，与产肉性能有关。' },
  { id: 'foreleg', label: '前肢', fx: 0.24, fy: 0.056, fz: 0.681, desc: '前肢较细短，站立时支撑前躯；脚底被毛。' },
  { id: 'tail', label: '尾', fx: 0.843, fy: 0.108, fz: 0.644, desc: '尾短，密生绒毛，一般下垂或略上翘。' }
]
const donkeyParts = [
  { id: 'head', label: '头', fx: 0.094, fy: 0.615, fz: 0.208, desc: '驴头大而长，额宽，鼻梁平直；口裂深度适中。' },
  { id: 'ears', label: '耳', fx: 0.14, fy: 0.914, fz: 0.295, desc: '耳长而大，直立灵活，是驴最显著的外貌特征。' },
  { id: 'neck', label: '颈', fx: 0.253, fy: 0.745, fz: 0.228, desc: '颈薄而长，肌肉不发达，鬐甲低而窄。' },
  { id: 'rump', label: '尻', fx: 0.792, fy: 0.572, fz: 0.942, desc: '尻宽而平，肌肉发达，与挽力有关。' },
  { id: 'tail', label: '尾', fx: 0.961, fy: 0.359, fz: 0.993, desc: '尾细长，尾帚毛少而短（与马发达的尾帚不同）。' },
  { id: 'foreleg', label: '前肢', fx: 0.467, fy: 0.066, fz: 0.368, desc: '四肢细长，肢势端正，蹄小而坚硬。' },
  { id: 'hindleg', label: '后肢', fx: 0.816, fy: 0.185, fz: 0.861, desc: '后肢肌肉发达，飞节低；蹄质坚实耐磨，适于山地驮运。' }
]
const buffaloParts = [
  { id: 'head', label: '头', fx: 0.117, fy: 0.577, fz: 0.885, desc: '头大而低垂，额宽，面部被浓密卷毛；以草为食，冬季能用头拱开积雪采食。' },
  { id: 'horn', label: '角', fx: 0.198, fy: 0.786, fz: 0.965, desc: '角短而粗，向上、向内弯曲；雄牛角较雌牛粗大。' },
  { id: 'shoulder', label: '肩峰', fx: 0.467, fy: 0.904, fz: 0.729, desc: '肩部隆起形成高大的肩峰，是前躯最高点；前躯明显高于后躯。' },
  { id: 'back', label: '背', fx: 0.736, fy: 0.632, fz: 0.85, desc: '背腰向后倾斜，后躯较窄小；与厚重的前躯长毛形成对比。' },
  { id: 'belly', label: '腹', fx: 0.472, fy: 0.282, fz: 0.764, desc: '腹大而圆，容纳发达的复胃（瘤胃等）以消化粗纤维。' },
  { id: 'tail', label: '尾', fx: 0.974, fy: 0.514, fz: 0.7, desc: '尾细长，末端有毛丛，用于驱赶蚊蝇。' },
  { id: 'foreleg', label: '前肢', fx: 0.409, fy: 0.116, fz: 0.739, desc: '前肢粗壮，前躯发达，肩部肌肉厚重。' },
  { id: 'hindleg', label: '后肢', fx: 0.795, fy: 0.031, fz: 0.371, desc: '后肢较短，肌肉发达；蹄宽大坚硬，善奔走。' }
]
const swanParts = [
  { id: 'head', label: '头', fx: 0.242, fy: 0.903, fz: 0.573, desc: '头小而圆，被羽；眼小，位于头侧。' },
  { id: 'beak', label: '喙', fx: 0.106, fy: 0.872, fz: 0.549, desc: '喙扁而宽，基部有黑色肉瘤（疣鼻天鹅），呈橙红色；适于滤食水草和藻类。' },
  { id: 'neck', label: '颈', fx: 0.241, fy: 0.659, fz: 0.561, desc: '颈细长，游泳时呈 S 形弯曲；颈椎数目多（约 23 枚），十分灵活。' },
  { id: 'body', label: '躯干', fx: 0.628, fy: 0.429, fz: 0.823, desc: '躯干丰满呈船形，被羽洁白厚密；尾脂腺发达，分泌油脂涂抹羽毛以防水。' },
  { id: 'wing', label: '翅', fx: 0.652, fy: 0.486, fz: 0.773, desc: '翼羽发达，飞翔能力强；飞羽排列紧密，展开时形成宽阔翼面。' },
  { id: 'tail', label: '尾', fx: 0.945, fy: 0.288, fz: 0.64, desc: '尾短，尾羽 18～24 枚，游泳时用于调整方向。' },
  { id: 'foot', label: '脚', fx: 0.408, fy: 0.102, fz: 0.744, desc: '腿短而靠后，三趾间具蹼（第四趾小而不着蹼），善游泳，陆上行走较笨拙。' }
]

// —— 二期：水生经济动物（蟹 / 龙虾 / 章鱼 / 海龟 / 水母 / 海豚 / 小丑鱼）——
const crabParts = [
  { id: 'carapace', label: '头胸甲', fx: 0.749, fy: 0.697, fz: 0.798, desc: '头胸部背面坚硬的甲壳，钙化程度高；前缘有额齿、侧缘有齿，形状是种类鉴定的重要依据。' },
  { id: 'claw', label: '螯足', fx: 0.346, fy: 0.403, fz: 0.917, desc: '第 1 对胸足，末端为螯（钳），用于捕食、防御和求偶。' },
  { id: 'leg', label: '步足', fx: 0.621, fy: 0.279, fz: 0.989, desc: '第 2～5 对胸足，用于爬行；部分种类末对步足特化为游泳足。' },
  { id: 'eye', label: '眼', fx: 0.619, fy: 0.576, fz: 0.857, desc: '具柄复眼，可转动和伸缩，眼柄末端为复眼。' }
]
const lobsterParts = [
  { id: 'claw', label: '螯足', fx: 0.208, fy: 0.262, fz: 0.879, desc: '第 1 对步足特化为强大的螯，用于捕食、防御和争斗。' },
  { id: 'antenna', label: '触角', fx: 0.335, fy: 0.898, fz: 0.386, desc: '头部有 2 对触角，第 2 触角特别发达，是重要的触觉和化学感受器官。' },
  { id: 'carapace', label: '头胸甲', fx: 0.464, fy: 0.555, fz: 0.635, desc: '覆盖头胸部背面的坚硬甲壳，保护内脏；前端有额剑。' },
  { id: 'leg', label: '步足', fx: 0.675, fy: 0.103, fz: 0.888, desc: '胸部有 5 对步足（十足目），用于爬行和捕食。' },
  { id: 'abdomen', label: '腹部', fx: 0.722, fy: 0.326, fz: 0.531, desc: '腹部由 6 节组成，肌肉发达；腹部快速弯曲可弹跳后退、逃避敌害。' },
  { id: 'tailfan', label: '尾扇', fx: 0.934, fy: 0.263, fz: 0.598, desc: '由尾节和尾肢组成，与腹部配合完成弹跳逃逸。' }
]
const octopusParts = [
  { id: 'mantle', label: '胴部', fx: 0.815, fy: 0.584, fz: 0.624, desc: '胴部（外套膜）呈囊状，内含外套腔、鳃和内脏团；外套膜收缩经漏斗喷水产生反冲，是主要运动方式。' },
  { id: 'eye', label: '眼', fx: 0.518, fy: 0.711, fz: 0.595, desc: '头侧有 1 对发达的眼，结构与脊椎动物眼相似但并非同源，属趋同进化。' },
  { id: 'arm', label: '腕', fx: 0.319, fy: 0.101, fz: 0.779, desc: '口周围有 8 条腕（八腕目），肌肉发达，可弯曲、抓握物体和爬行。' },
  { id: 'sucker', label: '吸盘', fx: 0.532, fy: 0.16, fz: 0.702, desc: '腕内侧排列的盘状结构，用于吸附和运动，并分布大量化学感受器。' }
]
const seaturtleParts = [
  { id: 'shell', label: '背甲', fx: 0.597, fy: 0.77, fz: 0.682, desc: '由脊椎骨、肋骨与角质盾片愈合而成，坚固而略扁平，呈流线型，利于游泳。' },
  { id: 'head', label: '头部', fx: 0.955, fy: 0.608, fz: 0.754, desc: '头较大，覆角质鳞片，不能缩入壳内（与多数陆龟、淡水龟不同）。' },
  { id: 'foreflip', label: '前肢', fx: 0.373, fy: 0.237, fz: 0.897, desc: '前肢特化为长而扁的鳍状肢，是主要划水推进器官。' },
  { id: 'hindflip', label: '后肢', fx: 0.821, fy: 0.614, fz: 0.641, desc: '后肢呈鳍状，用于掌握方向和辅助推进。' },
  { id: 'belly', label: '腹甲', fx: 0.6, fy: 0.449, fz: 0.696, desc: '腹面较薄的骨质甲板；腹甲与背甲之间由甲桥相连。' }
]
const jellyfishParts = [
  { id: 'bell', label: '伞部', fx: 0.613, fy: 0.788, fz: 0.922, desc: '伞部（伞盖）由中胶层和内、外胚层构成，内含胃腔和辐管；伞部收缩排水可推动身体运动。' },
  { id: 'margin', label: '伞缘', fx: 0.039, fy: 0.735, fz: 0.496, desc: '伞部边缘，常有缘瓣和感觉器（平衡囊、触手囊）。' },
  { id: 'oralarm', label: '口腕', fx: 0.648, fy: 0.451, fz: 0.958, desc: '伞下中央口周围下垂的粗大腕状结构，用于摄取食物并送入口中。' },
  { id: 'tentacle', label: '触手', fx: 0.549, fy: 0.097, fz: 0.503, desc: '伞缘下垂的细长触手，密布刺细胞；刺丝囊受刺激射出刺丝和毒素，用于捕食和防御。' }
]
const dolphinParts = [
  { id: 'beak', label: '吻（喙）', fx: 0.045, fy: 0.479, fz: 0.568, desc: '上下颌向前延伸形成喙状吻，口内有齿，用于捕食鱼类和头足类。' },
  { id: 'melon', label: '额隆', fx: 0.116, fy: 0.615, fz: 0.647, desc: '前额隆起的脂肪组织，用于聚焦声波，是齿鲸类回声定位的重要结构。' },
  { id: 'blowhole', label: '呼吸孔', fx: 0.16, fy: 0.722, fz: 0.586, desc: '位于头顶的单一呼吸孔（由鼻孔演化而来）；浮出水面时喷气换气。' },
  { id: 'dorsal', label: '背鳍', fx: 0.55, fy: 0.789, fz: 0.549, desc: '背部中央的鳍，用于保持身体平衡、辅助转向。' },
  { id: 'pectoral', label: '胸鳍', fx: 0.286, fy: 0.197, fz: 0.86, desc: '前肢特化为扁平的鳍状肢，内部保留指骨；用于平衡和转向。' },
  { id: 'tail', label: '尾鳍', fx: 0.927, fy: 0.264, fz: 0.715, desc: '尾端水平扩展的尾鳍，上下摆动产生强大推进力（与鱼类垂直尾鳍不同）。' }
]
const clownfishParts = [
  { id: 'eye', label: '眼', fx: 0.109, fy: 0.554, fz: 0.682, desc: '位于头部两侧，视觉发达，便于发现食物和敌害。' },
  { id: 'mouth', label: '口', fx: 0.05, fy: 0.457, fz: 0.64, desc: '位于吻端，口较小，以小型浮游生物和藻类为食。' },
  { id: 'dorsal', label: '背鳍', fx: 0.326, fy: 0.854, fz: 0.523, desc: '分硬棘部和软条部；前端硬棘可竖起防御，棘条数目是鱼类分类指标。' },
  { id: 'pectoral', label: '胸鳍', fx: 0.566, fy: 0.284, fz: 0.527, desc: '位于鳃盖后方的体侧，用于缓慢游动、悬停和精确转向。' },
  { id: 'tailfin', label: '尾鳍', fx: 0.862, fy: 0.445, fz: 0.52, desc: '尾鳍圆形，是主要推进鳍，鳍式是鱼类分类的重要依据。' },
  { id: 'band', label: '白带', fx: 0.478, fy: 0.571, fz: 0.651, desc: '体表有 3 条白色横带、边缘镶黑，是眼斑双锯鱼（公子小丑鱼）的典型特征。' }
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
      normalize: 1.62, autoFit: true, baseY: 0.0, baseX: -0.12, defaultView: 'obl', sway: 0.1, camY: 0.03,
      views: [
        { id: 'obl', label: '斜视', y: -0.12, x: -0.14, auto: true },
        { id: 'front', label: '正视', y: 0, x: 0, auto: true }
      ],
      rotY: 0,
      variants: [
        {
          tab: '大豆', var: 'AGR_MODEL_SOYBEAN', name: '大豆', sub: 'Glycine max · 豆科 · 生育时期',
          intro: '大豆从种子萌发到成熟经历出苗、幼苗生长、开花结荚、鼓粒成熟四个阶段。大豆是双子叶植物，种子无胚乳，子叶储藏营养。',
          parts: [
            { id: 's1', label: '种子萌发', fx: 0.045, fy: 0.12, fz: 0.5, desc: '种子吸水膨胀，胚根突破种皮向下生长，胚轴伸长把子叶带出地面（子叶出土型萌发）。' },
            { id: 's2', label: '幼苗期', fx: 0.29, fy: 0.2, fz: 0.5, desc: '子叶展开变绿，第一对真叶（单叶）展开，根系形成根瘤，进入共生固氮。' },
            { id: 's3', label: '开花结荚期', fx: 0.58, fy: 0.45, fz: 0.5, desc: '现蕾开花、结荚，营养生长与生殖生长并进，是产量形成的关键期，需水肥最多。' },
            { id: 's4', label: '成熟期', fx: 0.853, fy: 0.55, fz: 0.5, desc: '叶片变黄脱落，豆荚变干，籽粒鼓圆成熟，可收获。' }
          ]
        },
        {
          tab: '玉米', var: 'AGR_MODEL_CORNSTAGES', name: '玉米', sub: 'Zea mays · 禾本科 · 生育时期',
          intro: '玉米从苗期到成熟经历三叶期、拔节期、抽雄吐丝期、灌浆成熟期。玉米是单子叶植物，种子有胚乳。',
          parts: [
            { id: 's1', label: '三叶期', fx: 0.05, fy: 0.12, fz: 0.5, desc: '出苗后长出三片可见叶，幼苗由胚乳营养转为自养，根系开始扩展。' },
            { id: 's2', label: '拔节期', fx: 0.28, fy: 0.12, fz: 0.5, desc: '茎节间开始伸长，生长加快，进入穗分化；需追施拔节肥。' },
            { id: 's3', label: '抽雄吐丝期', fx: 0.6, fy: 0.38, fz: 0.5, desc: '雄穗抽出散粉，雌穗吐丝受粉；此期对水分最敏感，是需水临界期。' },
            { id: 's4', label: '成熟期', fx: 0.88, fy: 0.62, fz: 0.5, desc: '籽粒灌浆后乳线消失、黑层出现，果穗成熟，可收获。' }
          ]
        },
        {
          tab: '小麦', var: 'AGR_MODEL_WHEATSTAGES', name: '小麦', sub: 'Triticum aestivum · 禾本科 · 生育时期',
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
  },
  {
    file: 'crop-growth-2.html', title: '作物生育时期 3D 模型（二）· 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Rice / Cotton / Sugarcane / Potato / Tomato / Sunflower / Watermelon / Strawberry Crop Growth & Stages”。每幅模型从左到右展示同一作物由苗期到成熟的四个生育时期，序号圆点自动落在各时期植株顶端；点击圆点或词条看各时期特征。',
    scripts: ['rice', 'cotton', 'sugarcane', 'potato', 'tomato', 'sunflower', 'watermelon', 'strawberry'],
    cfg: {
      normalize: 1.62, autoFit: true, baseY: 0.0, baseX: -0.12, defaultView: 'obl', sway: 0.1, camY: 0.03,
      views: [
        { id: 'obl', label: '斜视', y: -0.12, x: -0.14, auto: true },
        { id: 'front', label: '正视', y: 0, x: 0, auto: true }
      ],
      rotY: 0,
      variants: crop2Variants
    }
  },
  {
    file: 'plant-organs.html', title: '植物器官 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Leaf / Tulip / Acorn / Pine Cone”。切换标签看叶、花、果实（坚果）与球果的形态结构；点击圆点或词条看各部位的位置与功能。',
    scripts: ['leaf', 'tulip', 'acorn', 'pinecone'],
    cfg: {
      normalize: 1.7, camDist: 2.95, baseY: 0, baseX: 0, defaultView: 'front', views: OBJECT_VIEWS, sway: 0.16,
      variants: [
        { tab: '叶', var: 'AGR_MODEL_LEAF', baseX: 1.1, camDist: 2.75, name: '叶', sub: '叶的形态结构 · 3D 模型', intro: '叶是植物进行光合作用和蒸腾作用的主要器官，由叶片、叶脉和叶柄组成。模型为一组落叶，标注其中一枚典型叶片。', parts: leafParts },
        { tab: '郁金香', var: 'AGR_MODEL_TULIP', baseX: 0.02, camDist: 3.55, name: '郁金香', sub: '植株形态 · 3D 模型', intro: '郁金香是百合科多年生草本，具地下鳞茎；叶基生、带状，花单生茎顶，花被片 6 枚，雄蕊 6 枚，雌蕊 1 枚。模型为一束切花，标注其中一支。', parts: tulipParts },
        { tab: '橡子', var: 'AGR_MODEL_ACORN', baseX: 0.62, camDist: 2.8, name: '橡子', sub: '壳斗科 · 坚果与壳斗 · 3D 模型', intro: '橡子是栎属植物的坚果，基部有由总苞发育而成的壳斗（杯状），是壳斗科的重要识别特征。模型为多枚橡子组合，标注其中一枚。', parts: acornParts },
        { tab: '松果', var: 'AGR_MODEL_PINECONE', baseX: 0.12, camDist: 3.05, name: '松果', sub: '松科 · 雌球果 · 3D 模型', intro: '松的雌球果由多数种鳞螺旋排列在球果轴上组成，种子着生于种鳞腹面基部，成熟时种鳞张开散出种子。', parts: pineconeParts }
      ]
    }
  },
  {
    file: 'microbes.html', title: '微生物与分子 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Bacteria / Virus / Prokaryotic Cell / DNA / Protein Model / Neuron / Blood Cells”。切换标签看微生物、核酸、蛋白质、神经元与血细胞的形态；点击圆点或词条看考点。',
    scripts: ['bacteria', 'virus', 'prokaryotic', 'dna', 'protein', 'neuron', 'bloodcells'],
    cfg: {
      normalize: 1.7, camDist: 2.95, baseY: 0, baseX: 0, defaultView: 'front', views: OBJECT_VIEWS, sway: 0.16,
      variants: [
        { tab: '细菌', var: 'AGR_MODEL_BACTERIA', camDist: 2.2, name: '细菌', sub: '原核生物 · 3D 模型', intro: '细菌是单细胞原核生物，无成形的细胞核，以二分裂方式增殖。模型示细菌的剖面结构。', parts: bacteriaParts },
        { tab: '病毒', var: 'AGR_MODEL_VIRUS', camDist: 3.35, name: '病毒', sub: '非细胞生物 · 3D 模型', intro: '病毒无细胞结构，由蛋白质衣壳和内部的遗传物质（DNA 或 RNA）组成，专性寄生在活细胞内。模型示冠状病毒类囊膜病毒的形态。', parts: virusParts },
        { tab: '原核细胞', var: 'AGR_MODEL_PROKARYOTIC', camDist: 1.85, baseX: 0.4, name: '原核细胞', sub: '细菌细胞结构 · 3D 模型', intro: '原核细胞没有以核膜为界限的细胞核，只有拟核；细胞器只有核糖体。模型以剖切示意细菌的拟核、细胞质与细胞壁。', parts: prokaryoticParts },
        { tab: 'DNA', var: 'AGR_MODEL_DNA', camDist: 3.55, name: 'DNA', sub: '脱氧核糖核酸双螺旋 · 3D 模型', intro: 'DNA 呈规则的双螺旋结构，由两条反向平行的脱氧核苷酸链组成，碱基遵循 A—T、G—C 互补配对原则。', parts: dnaParts },
        { tab: '蛋白质', var: 'AGR_MODEL_PROTEIN', camDist: 3.15, name: '蛋白质', sub: '多肽链空间结构 · 3D 模型', intro: '蛋白质由氨基酸脱水缩合形成多肽链，盘曲折叠成具有特定空间结构的蛋白质，结构多样性决定功能多样性。模型示 α-螺旋与 β-折叠。', parts: proteinParts },
        { tab: '神经元', var: 'AGR_MODEL_NEURON', camDist: 2.5, name: '神经元', sub: '神经细胞 · 3D 模型', intro: '神经元是神经系统结构和功能的基本单位，由胞体、树突和轴突组成，能接受刺激、产生并传导兴奋。', parts: neuronParts },
        { tab: '血细胞', var: 'AGR_MODEL_BLOODCELLS', camDist: 3.9, name: '血细胞', sub: '血液有形成分 · 3D 模型', intro: '血细胞包括红细胞、白细胞和血小板；红细胞无细胞核，含血红蛋白，主要运输氧气。', parts: bloodcellsParts }
      ]
    }
  },
  {
    file: 'farm-animals-2.html', title: '其他畜禽外貌 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Horse / Goat / Rabbit / Donkey / Buffalo / Swan”。切换标签看马、山羊、兔、驴、野牛、天鹅的外貌部位；点击圆点或词条看各部位的位置与鉴定要点。',
    scripts: ['horse', 'goat', 'rabbit', 'donkey', 'buffalo', 'swan'],
    cfg: {
      normalize: 1.7, camDist: 3.05, baseY: -0.32, baseX: -0.06, defaultView: 'obl', views: ANIMAL_VIEWS,
      variants: [
        { tab: '马', var: 'AGR_MODEL_HORSE', name: '马', sub: '外貌部位 · 3D 模型', intro: '马的外貌鉴定按头、颈、鬐甲、背腰、尻、胸腹、四肢和尾等部位观察；要求头清秀、颈长而斜，背腰平直，四肢端正。', parts: horseParts },
        { tab: '山羊', var: 'AGR_MODEL_GOAT', camDist: 3.2, name: '山羊', sub: '外貌部位 · 3D 模型', intro: '山羊体躯较紧凑，头呈三角形，耳直立或下垂，颌下有须，四肢结实，适于放牧。', parts: goatParts },
        { tab: '兔', var: 'AGR_MODEL_RABBIT', camDist: 3.45, name: '兔', sub: '外貌部位 · 3D 模型', intro: '家兔头小而清秀，耳长而灵活，眼大而圆，胸宽，背腰平直，后肢发达，善跳跃。', parts: rabbitParts },
        { tab: '驴', var: 'AGR_MODEL_DONKEY', camDist: 3.25, name: '驴', sub: '外貌部位 · 3D 模型', intro: '驴头大耳长，颈部薄而长，鬐甲低，背腰短而坚实，尻宽而平，四肢细长，蹄小而坚实。', parts: donkeyParts },
        { tab: '野牛', var: 'AGR_MODEL_BUFFALO', camDist: 3.2, name: '野牛', sub: '牛科 · 野牛属 · 3D 模型', intro: '野牛体躯粗壮，头大而低，肩部隆起成肩峰，前躯被毛长而密，后躯较短，四肢粗壮；耐寒，善奔跑。', parts: buffaloParts },
        { tab: '天鹅', var: 'AGR_MODEL_SWAN', camDist: 3.3, name: '天鹅', sub: '游禽外貌 · 3D 模型', intro: '天鹅体大而颈长，喙扁而宽、基部有肉瘤，被羽洁白；腿短而靠后，脚具蹼，善游泳。', parts: swanParts }
      ]
    }
  },
  {
    file: 'aquatic.html', title: '水生经济动物 3D 模型 · 交互演示',
    hint: '写实 3D 模型（CC0 · Grab3D）“Crab / Lobster / Octopus / Sea Turtle / Jellyfish / Dolphin / Clownfish”。切换标签看甲壳类、头足类、爬行类、刺胞动物、海洋哺乳类与鱼类的形态；点击圆点或词条看各部位的位置与功能。',
    scripts: ['crab', 'lobster', 'octopus', 'seaturtle', 'jellyfish', 'dolphin', 'clownfish'],
    cfg: {
      normalize: 1.7, camDist: 3.05, baseY: -0.32, baseX: -0.06, defaultView: 'obl', views: ANIMAL_VIEWS,
      variants: [
        { tab: '蟹', var: 'AGR_MODEL_CRAB', camDist: 2.25, name: '蟹', sub: '甲壳纲 · 十足目 · 3D 模型', intro: '蟹的头胸部发达，背覆头胸甲，腹部退化并折贴在头胸甲腹面；有 1 对螯足和 4 对步足。', parts: crabParts },
        { tab: '龙虾', var: 'AGR_MODEL_LOBSTER', camDist: 3.0, name: '龙虾', sub: '甲壳纲 · 十足目 · 3D 模型', intro: '龙虾体呈圆筒形，头胸甲坚硬，触角发达，第 1 对步足为强大的螯足，腹部发达，末端为尾扇。', parts: lobsterParts },
        { tab: '章鱼', var: 'AGR_MODEL_OCTOPUS', camDist: 2.65, name: '章鱼', sub: '头足纲 · 八腕目 · 3D 模型', intro: '章鱼身体分头、足和胴部；胴部呈囊状，头侧有发达的眼，口周围有 8 条腕，腕内侧具吸盘。', parts: octopusParts },
        { tab: '海龟', var: 'AGR_MODEL_SEATURTLE', camDist: 2.8, name: '海龟', sub: '爬行纲 · 龟鳖目 · 3D 模型', intro: '海龟背覆坚硬的背甲，腹面为腹甲；四肢演化为桨状鳍足，适于海洋中游泳，尾短。', parts: seaturtleParts },
        { tab: '水母', var: 'AGR_MODEL_JELLYFISH', camDist: 3.5, name: '水母', sub: '刺胞动物 · 钵水母纲 · 3D 模型', intro: '水母躯体呈伞状，称伞部；伞缘垂有触手，伞下中央有口和口腕，触手上有刺细胞，可用于捕食和防御。', parts: jellyfishParts },
        { tab: '海豚', var: 'AGR_MODEL_DOLPHIN', camDist: 2.5, name: '海豚', sub: '哺乳纲 · 鲸目 · 3D 模型', intro: '海豚是水生哺乳动物，体呈流线型；前肢为鳍状，后肢退化，背有背鳍，尾端为水平的尾鳍；头顶有呼吸孔，胎生哺乳。', parts: dolphinParts },
        { tab: '小丑鱼', var: 'AGR_MODEL_CLOWNFISH', camDist: 2.7, name: '小丑鱼', sub: '硬骨鱼纲 · 雀鲷科 · 3D 模型', intro: '小丑鱼体侧扁，体表具 3 条白色横带；背鳍分硬棘部和软条部，尾鳍圆形，与海葵共生。', parts: clownfishParts }
      ]
    }
  }
]

const outDir = path.join(__dirname, '..', 'public', 'interactive')
for (const p of PAGES) {
  // 每个模型补上脚本名（如 goat），页面不再阻塞加载全部模型，由 agri-viewer 按需注入脚本
  ;(p.cfg.variants || []).forEach(v => {
    if (!v.script) v.script = String(v.var || '').replace(/^AGR_MODEL_/, '').toLowerCase()
  })
  fs.writeFileSync(path.join(outDir, p.file), HTML(p), 'utf8')
  console.log('wrote', p.file)
}