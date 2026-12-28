# REA 证据说明：怎么把 Unimathity 拆开看的

> REA = Reverse-Engineer-Anything skill（`C:\Users\yzs\.agents\skills\reverse-engineer-anything\SKILL.md`），CLI 为 `rea-agents@7.2.0`。
> 本目录 `rea-evidence/` 保存了全部原始证据，可复查、可重放。

## 1. 调用方式（本次的坑都记在这）

| 项 | 实际情况 |
| --- | --- |
| CLI 路径 | `C:\Users\yzs\AppData\Roaming\npm\node_modules\rea-agents\scripts\rea.mjs` |
| Node 版本 | 系统 PATH 里的 node 是 sandbox 的 v22.23.2（REA 要求 ≥ 22.23.4），**必须**用 `C:\Program Files\nodejs\node.exe`（v26.13.0）调用：`& "C:\Program Files\nodejs\node.exe" "...\rea.mjs" <cmd>` |
| MCP | 本会话未接入 REA MCP，走 CLI |
| 直连受限 | unimathity.com 的 TLS 在 Edge/Chromium 默认策略下报 `net::ERR_ABORTED`；curl 正常。Edge 需加 `--ignore-certificate-errors` 才能打开 |
| `rea launch` 失败 | launch 模式没有忽略证书的选项 → 改用 **CDP connect** 模式：先起 headless Edge `--remote-debugging-port=9333 --ignore-certificate-errors --window-size=1280,900 --user-data-dir=%TEMP%\edge_rea_cdp`，用 CDP `PUT /json/new` 开标签，`rea list-browser-targets http://127.0.0.1:9333 --json` 拿 `target_id`，再 `rea capture-browser-scenario scenario.json --detail summary --evidence_output <file>` |
| 场景 json 要点 | `browser: {mode:"connect", cdp_endpoint, target_id}`；**必须**写 `environment: {service_workers:"allow"}`，否则报 `service_worker_blocked`；`wait_for_timeout` 动作不接受 `timeout_ms`；`evidence_output` 不可重名 |
| 截图提取 | 截图以 base64 内嵌在证据 JSON 里，用正则 `'"([A-Za-z0-9+/=]{5000,})","media_type":"image/png"'` 抽出后存 PNG |

关闭时按命令行特征 `*edge_rea_cdp*` 结束 msedge 残留进程。

## 2. 抓到了什么（`rea-evidence/`）

| 文件 | 内容 | 用在哪 |
| --- | --- | --- |
| `scenario-home-connect.json` → `home-capture.json`、`home-capture-shot0.png` | 首页（1280 宽）完整 DOM 文本 + 截图 | home 布局、导航项、文案结构 |
| `probe-pages-text.txt` | 首页等页面全量可见文本 | 首页板块顺序与用词 |
| `scenario-shelf.json` → `shelf-capture.json`、`shelf-shot0.png` | `/knowledge` 书架页 | 书架三态：最近学习 / tab（讲义·题集·速览）/ 搜索 + 视图切换 / 分组书本卡片 |
| `scenario-knowledge-section.json` → `knowledge-section-capture.json`、`knowledge-section-capture-v2.json`、`knowledge-section-v2-shot0.png` | `/knowledge?course=calculus&section=1.1` 阅读页（1280 宽） | 左侧课程树 + 正文卡片 + 右侧浮动上下箭头；`@` 模板渲染后的排版 |
| `scenario-exercises.json` / `scenario-cramming.json` → `exercises-capture.json`、`cramming-capture.json`、`*-shot0.png` | 场景里 section slug 写错，页面提示「链接中的页面不存在或已下线」 | **只作反证**：题集/速览结构改以 API JSON 为准（见 §3） |
| `probe-home.png`、`probe-knowledge.png`、`probe-exercises.png`、`probe-cramming.png` | Playwright 宽屏探测截图 | 视觉 token（底色、网格、藏青、橙色、衬线标题） |
| `probe-network.txt` | 首页网络请求记录 | 发现 API 入口 `/api/content/...` |
| `api-courses-{knowledge,exercise,cramming}.json` | 三库目录接口原始返回 | 目录数据结构（见 §3） |
| `api-course-calculus.json`、`api-course-calculus-{exercise,cramming}.json` | 单课程接口 | 目录同构关系 |
| `api-section-calculus-1-1.json` | 单节内容接口 | 发现 `.math.md` 模板指令集（§4） |
| `site-assets/` | 站点 JS/CSS chunk（index-*.js、KnowledgePage、HomePage、ExercisesPage、CrammingPage 等） | 路由表、API 路径、样式变量二次核对 |
| `gh-search*.cjs`、`gh-search*.log`、`github-agronomy-search-{1..4}.json` | GitHub 农学资源检索脚本与原始结果 | `docs/GitHub农学资源与华农本土化.md` |
| `pw-verify.cjs`、`pw-verify.log`、`verify/` | 成品 Playwright 自检脚本、日志、14 张截图、`verify-report.json` | 验收报告（复刻对照表 §8） |

## 3. 从 API JSON 反推出的内容结构

- `GET /api/content/courses/?library=knowledge` → 课程数组，每门课 `chapters[].sections[]`，section 含 `num/slug/title/access/subsections[]`；
- `library=exercise` → `exercises[].groups[].sections[]`；
- `library=cramming` → `cramming[].sections[]`；
- `GET /api/content/sections/{slug}/` → `content` 字段是自定义 `.math.md` 模板文本。

本站 `src/data/catalog.js` 刻意保持同构，未来若接真实后端可直接换数据源。

## 4. 从 `api-section-calculus-1-1.json` 提取的模板指令

`@chapter N | 标题`、`@section`、`@subsection`、`@text`、`@def N | 名称`、`@problem 标签 | 题型 | 难度 | 考点`、`@solution 解`（`思路/推导/结论` 三段）、`@interactive kind | 标题`（下接 `scene: …`）、`@tikz`。另从 `unimathity-visual` 仓库结构得知前端是 Vue + templateParser.js + KaTeX + iframe postMessage + node-tikzjax。

## 5. 版权边界

- 只借鉴：信息架构、路由命名、模板指令语法、视觉 token、交互机制；
- **不复制**：原站讲义正文、例题原文、题库、`unimathity-visual` 仓库无 LICENSE 的源码；本站 26 个讲义文件全部自写，3 个交互 HTML 全部自写；
- 品牌不复用「Unimathity」，改名「耕读农学」。

## 6. 重放方式

```powershell
# 1) 启动带 CDP 的 Edge（需已登录会话可省）
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --remote-debugging-port=9333 --ignore-certificate-errors --window-size=1280,900 --user-data-dir="$env:TEMP\edge_rea_cdp" about:blank
# 2) 开新标签
Invoke-RestMethod -Method Put "http://127.0.0.1:9333/json/new?https://unimathity.com/"
# 3) 列 target
& "C:\Program Files\nodejs\node.exe" "C:\Users\yzs\AppData\Roaming\npm\node_modules\rea-agents\scripts\rea.mjs" list-browser-targets http://127.0.0.1:9333 --json
# 4) 回放场景（target_id 填 3 的输出）
& "C:\Program Files\nodejs\node.exe" "C:\Users\yzs\AppData\Roaming\npm\node_modules\rea-agents\scripts\rea.mjs" capture-browser-scenario rea-evidence\scenario-shelf.json --detail summary --evidence_output rea-evidence\shelf-capture.json
```

## 7. 成品自检

`rea-evidence/pw-verify.cjs`：用 `rea-agents` 自带的 playwright-core + 本机 Edge headless，直接 `file:///…/nongxue-site/dist/index.html` 打开验收，覆盖桌面 1440 与移动 390 两档，结果见 `rea-evidence/verify/verify-report.json`（0 console error、0 page error、移动端 0 横向溢出）。