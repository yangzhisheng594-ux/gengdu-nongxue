# 耕读农学 · 华农农学复习站

面向华中农业大学农学类课程的交互复习站：讲义 + 题集 + 速览 + AI 伴学 + 智能组卷 + 学习记录。

- **在线试用**：https://yangzhisheng594-ux.github.io/gengdu-nongxue/
- **本地运行**：直接双击 `nongxue-site/dist/index.html`（需与 `interactive/` 目录同级），或 `cd nongxue-site && npm i && npm run dev`

## 内容

8 门课（植物学、植物生理学、生物化学、遗传学、土壤肥料学、作物栽培学、植物保护学、田间试验与生物统计），共 26 篇自写讲义（18 讲义 + 5 题集 + 3 速览），48 道例题进入组卷题库。

本土化案例：傅廷栋—波里马油菜雄性不育、湖北水稻晒田/孕穗保水、南方红壤酸化与石灰改良、稻飞虱/二化螟/菌核病等。

## 功能

| 页面 | 说明 |
| --- | --- |
| 首页 | 站点介绍 + 四个核心数据 + 三库入口 + 课程总览 |
| 书架（讲义 / 题集 / 速览） | 搜索、网格/列表切换、已读进度 |
| 阅读页 | 课程树 + 模板渲染（定义/定理/例题/解答提示）+ KaTeX + 收藏 + 上下节 |
| 交互演示 | 光响应曲线、孟德尔分离比、土壤质地三角图（纯手写 HTML，无依赖） |
| AI 伴学 | 本地全文检索（bigram 打分取 Top2 段落 + 出处链接） |
| 智能组卷 | 从全部 `@problem` 随机抽题，逐题/全部显示答案 |
| 我的 | 已读 / 收藏 / 最近学习（localStorage） |
| 社区 | 本地演示版（发帖 / 点赞） |

## 目录

```
docs/                    # 复刻对照表、REA 证据说明、GitHub 农学资源与华农本土化、screenshots/
nongxue-site/            # 站点源码（Vue3 + Vite + KaTeX + vite-plugin-singlefile）
  ├─ src/                # 页面、组件、解析器、目录与 26 篇 .agr.md 讲义
  ├─ public/interactive/ # 3 个交互演示 HTML
  └─ README.md           # 结构说明与写讲义模板语法
```

## 截图

| 首页 | 书架 |
| --- | --- |
| ![首页](docs/screenshots/01b-home-1440-full.png) | ![书架](docs/screenshots/02b-shelf-knowledge-1440-full.png) |

| 阅读页 · 孟德尔分离比 | 土壤质地三角图 |
| --- | --- |
| ![遗传学](docs/screenshots/04-reader-gen-1-1-1440.png) | ![土壤](docs/screenshots/05-reader-soil-1-1-1440.png) |

| 智能组卷 | 移动端首页 |
| --- | --- |
| ![组卷](docs/screenshots/10-exam-1440.png) | ![移动端](docs/screenshots/20b-mobile-home-full.png) |

## 文档

- [复刻对照表：Unimathity → 耕读农学](docs/复刻对照表.md)
- [REA 证据说明](docs/REA证据说明.md)
- [GitHub 农学资源与华农本土化](docs/GitHub农学资源与华农本土化.md)

## 声明

非华中农业大学官方项目；所有讲义与题目为学习整理，仅供复习参考。参照 Unimathity 的信息架构与交互形态自写实现，未复制其正文与源码。