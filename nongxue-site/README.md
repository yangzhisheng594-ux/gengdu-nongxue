# 耕读农学（nongxue-site）

华中农业大学农学类课程复习站：**交互讲义 + 题集 + 速览 + AI 伴学 + 智能组卷 + 学习记录**。参照 Unimathity 的信息架构与交互形态实现，内容全部自写，无后端、可离线使用。

## 目录结构

```
nongxue-site/
├─ index.html
├─ package.json            # vite + vue3 + vue-router + katex + vite-plugin-singlefile
├─ vite.config.js          # base './' + viteSingleFile（打包成单文件，可 file:// 双击打开）
├─ public/
│  ├─ favicon.svg
│  └─ interactive/         # 3 个自写交互演示（纯手写 HTML/CSS/JS，无依赖）
│     ├─ photo-light-response.html   光响应曲线（非直角双曲线）
│     ├─ mendel-ratio.html           孟德尔分离比模拟
│     └─ soil-triangle.html          土壤质地三角图
├─ src/
│  ├─ main.js / router.js / App.vue
│  ├─ styles/main.css      # 视觉 token 与全部组件样式
│  ├─ data/catalog.js      # 课程目录（与 Unimathity courses API 同构）
│  ├─ content/             # 26 篇 .agr.md 讲义 + index.js 自动收集
│  ├─ lib/
│  │  ├─ parser.js         # .agr.md 模板解析（@chapter/@section/@text/@def/@problem/@solution/@interactive…）
│  │  ├─ tex.js            # KaTeX 渲染辅助
│  │  └─ progress.js       # localStorage：已读 / 收藏 / 最近学习
│  ├─ components/          # SiteHeader / SiteFooter / BookCover / ContentBlocks / InteractiveEmbed
│  └─ pages/               # HomePage / LibraryPage / AiPage / ExamPage / ProfilePage / CommunityPage
└─ dist/                   # 构建产物（index.html + interactive/ + favicon.svg）
```

## 使用

- **直接看**：双击 `dist/index.html`（`file://` 可运行，所有 JS/CSS/字体已内联）。
- **本地开发**：`npm i` 后 `npm run dev`。
- **重新构建**：`npm run build`（Windows 若项目路径在 `C:\Users\yzs\Doubao` 这类 junction 下，请 `cd` 到真实路径再构建）。

## 路由（hash 模式）

| 路由 | 页面 |
| --- | --- |
| `#/` | 首页 |
| `#/knowledge`、`#/exercises`、`#/cramming` | 书架（讲义 / 题集 / 速览），支持搜索、网格/列表切换 |
| `#/knowledge?course=<课程id>&section=<节id>` | 阅读页（课程树 + 正文 + 浮动上下箭头 + 翻页） |
| `#/ai` | AI 伴学（本地全文检索版） |
| `#/exam` | 智能组卷（从全部 `@problem` 随机抽题） |
| `#/profile` | 我的学习记录、收藏、最近学习 |
| `#/community` | 社区（localStorage 演示版） |

## 写讲义（`.agr.md`）

新增一篇：`src/content/<slug>.agr.md`，并在 `src/data/catalog.js` 对应章节 `sections` 中登记 `slug`。

模板指令（每行以 `@` 开头，正文行不得以 `@` 开头）：

```
@chapter 1 | 细胞与组织
@section 1.1 | 植物细胞的结构
@subsection 1.1.1 | 细胞壁
@text
正文段落支持 `- 列表`、`| 表格 |`、**粗体**、$行内公式$、$$块级公式$$。
@def 1.1 | 选择透性
原生质层……
@note 易错 | 半透膜 ≠ 选择透性膜
……
@problem 例1.1 | 计算 | ★★ | 水势计算
题干……
@solution 解
思路 | ……
推导 | ……
结论 | ……
@interactive light | 光响应曲线
src: interactive/photo-light-response.html
note: 拖动滑块观察净光合速率随光强变化
```

- `@def` / `@theorem` / `@lemma` / `@corollary` 渲染为彩色定义框，`@note` 为提示框。
- `@problem` 的标签会进入「智能组卷」题库，`☆/★` 收藏写入 `nongxue.progress.v1`。
- `@interactive` 的 iframe 高度由子页 `postMessage({type:'agr-embed-height', height})` 回传，父页 `InteractiveEmbed.vue` 接收（高度限制 240–900px）。子页需同时监听 `agr-embed-init` 重新上报。

## 说明

- 无账号体系；「登录/注册」按钮进入本地「我的」页面。
- AI 伴学为本地检索（bigram 词项打分取 Top2 段落摘录 + 出处链接），不调用在线模型。
- 社区为浏览器本地演示（种子帖 + 发帖 + 点赞），数据存 `nongxue.community.v1`。
- 所有内容为学习整理，非华中农业大学官方项目。