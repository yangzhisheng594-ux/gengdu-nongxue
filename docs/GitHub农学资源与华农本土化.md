# GitHub 农学资源盘点与华农本土化

> 检索时间：2026-12-29，通过 GitHub Search API（`api.github.com/search/repositories`）用 Node 脚本分批查询，原始返回存于 `rea-evidence/github-agronomy-search-{1..4}.json`，脚本 `rea-evidence/gh-search*.cjs`。
> 说明：中文关键词加 `in:name` 基本返回 0 结果，有效结果均来自英文关键词；star 数为检索当时数值。

## 1. 检索结论（先看这里）

1. **没有一个可以直接 fork 的「华农农学复习站」**：最接近的是 `ElderMedic/openHZAU`（137★，华中农业大学课程资料），但它是资料仓库而不是网站，资料版权属原整理者，不适合直接搬运上线。
2. **开源农学资源分四类**：作物模型模拟（DSSAT/PCSE/Helios）、植物表型与病害识别数据集/代码（PlantVillage/PlantCV 等）、农业资源清单（awesome 系列）、华农校内仓库（openHZAU 等）。**没有一类是「交互讲义 + 题库」形态**，所以本站讲义必须自己写。
3. **本土化落点**：课程体系与术语按华农农学类培养方案（作物学、植物保护、农业资源与环境的基础课）组织；案例用湖北/华中主栽作物（水稻、油菜）与南方红壤；华农科研传统（傅廷栋—波里马油菜雄性不育）写进正文。

## 2. 值得看的仓库（按相关性分层）

### A. 华农相关（用于核对课程体系与校内语境）

| 仓库 | ★ | 用途 | 本站怎么用 |
| --- | --- | --- | --- |
| ElderMedic/openHZAU | 137 | 华中农业大学课程资料（master 分支，含遗传学、生物化学、普通生物学、概率论等） | 章节命名与课程清单对照；**不搬运资料** |
| Lipapaldl/HZAU-DeepLearningClass | 23 | 华农深度学习课程 | 参考"课程 + 资料"的组织方式 |
| Allenhua/HzauStudy | 12 | 华农学习资料 | 同上 |
| eriche2016/HZAU_UnderGraduateThesis_Template | 16 | 华农本科毕业论文模板 | 后续做"毕业设计"模块可用 |
| WangWaud/HZAU_Zotero | 12 | 华农 Zotero 样式 | 参考文献格式参考 |
| bionlp-hzau/BioNLP-Corpus | 34 | 华农生物信息语料 | 暂不相关 |

### B. 农学基础 / 作物模型 / 资源清单（选题与术语校对）

| 仓库 | ★ | 用途 |
| --- | --- | --- |
| growingdatafoundation/awesome-agriculture | 1,943 | 农业开源资源总清单 |
| microsoft/farmvibes-ai | 927 | 农业遥感与 AI 工具箱 |
| px39n/Awesome-Precision-Agriculture | 149 | 精准农业资源清单 |
| ajwdewit/pcse | 296 | Python 作物生长模拟（WOFOST） |
| DSSAT/dssat-csm-os | 241 | DSSAT 作物系统模型 |
| PlantSimulationLab/Helios | 126 | 3D 作物冠层与光截获模拟 |
| EDSEL-skoltech/awesome_crop_models | 63 | 作物模型清单 |
| AgriculturalSemantics/agro | 72 | 农业本体/术语（Agronomy Ontology） |

> 这些是"研究工具"，不是教学内容；本站只在写"作物产量—源库流""田间试验"等章节时对照术语，不引入依赖。

### C. 植物表型 / 病害识别（后续做"拍照识病"再用）

| 仓库 | ★ | 用途 |
| --- | --- | --- |
| spMohanty/PlantVillage-Dataset | 1,061 | 作物病害叶片图像数据集（学界常用基准） |
| danforthcenter/plantcv | 855 | 植物表型图像分析库 |
| Gladiator07/Harvestify | 500 | 作物/病害识别 Web 应用 |
| pratikkayal/PlantDoc-Dataset | 478 | 田间病害图像数据集 |
| roinli/HUIZHI-nongyeOS-cloud | 373 | 农业 SaaS 参考 |
| TommyZihao/EasyFarming | 162 | 农业问答/应用 |
| wanghao15536870732/DiseaseIdentification | 153 | 病害识别 App 参考 |
| cropandweed/cropandweed-dataset | 143 | 作物与杂草分割数据集 |
| Zhaohui-Xu/Identification_of_rice | 112 | 水稻表型识别 |
| steevian/yolov11-crop-disease-detection | 27 | YOLOv11 作物病害检测实现 |

### D. 鱼类识别（不在本站范围，留作下一阶段）

- `Fishial-Fish-Identification`（132★）：唯一较活跃的鱼类物种识别方向；
- `inaturalist/inaturalist-open-data`（168★）：开放物种观测数据；
- 结论：鱼类物种级识别没有高星成熟项目，若要做需自拍自建华中主养鱼类（草鱼、鲢、鳙、鲤、鲫、鳜、黄颡鱼等）图库，PlantVillage 那套以植物病害为主，不能直接套用。

## 3. 已经落进本站的华农本土化（可在站内核对）

| 课程 / 小节 | 华农 / 华中元素 |
| --- | --- |
| 植物学 1.1 | 后含物鉴定以草酸钙结晶、淀粉粒（华农植物学实验常见考点）为主 |
| 植物生理学 1.1 / 2.1 | 水势、光响应曲线模型；例题用成熟叶肉细胞、表皮细胞相邻比较 |
| 遗传学 1.1 / 1.2 / 2.1 | 玉米三点测交数据（玉米是华中地区主栽作物与遗传学模式材料） |
| 土壤肥料学 2.1 | 南方红壤酸化成因（淋溶、铝活化、生理酸性肥）与石灰改良；土壤质地三角图 |
| 作物栽培学 2.1 | 湖北水稻：够苗晒田、浅水勤灌、孕穗期保水；"预期穗数 85%"指标计算 |
| 作物栽培学 2.2 | 油菜（华农优势作物）：傅廷栋院士与波里马细胞质雄性不育系、硼肥防"花而不实"、菌核病清沟排渍、三沟配套 |
| 植物保护学 2.1 | 稻飞虱、稻纵卷叶螟、二化螟、蚜虫、蓟马等华中稻田/油菜田主要害虫 |
| 田间试验与生物统计 | 田间试验设计三原则、t 检验算例（品种比较、配对施肥试验） |

## 4. 下一步本土化路线（按投入产出排序）

| 优先级 | 事项 | 参考资源 | 说明 |
| --- | --- | --- | --- |
| P0 | 对照 openHZAU 与华农培养方案核对课程/章节命名，补齐各课"华农期末高频考点"标注 | openHZAU | 纯编辑工作，不涉及搬运 |
| P0 | 讲师讲义按华农教务处教材版本校对（如《植物生理学》潘瑞炽版口径） | — | 防止与我方自写口径不一致 |
| P1 | 接华农教务：课表、考试安排 → 复习提醒 | xiaou 项目已调研的 PanSomeone/OpeningSchool 接口 | 需统一身份认证，放服务端，前端不放账号密码 |
| P1 | 题库补充"历年期末/考研回忆题"（需授权来源，标注年份与来源） | openHZAU | 不能凭空编题 |
| P2 | 拍照识病/识虫（PlantVillage、PlantDoc、yolov11 方案） | 见 §2-C | 需确认各数据集许可证，按 C 类仓库的论文/许可条款单独评估 |
| P2 | 作物生长模拟可交互（光截获、叶面积指数 LAI） | Helios、PCSE | 对应本站"作物栽培学"下一批交互演示 |
| P3 | 鱼类识别（强鱼类病害识别） | Fishial | 无成熟高星项目，需自建数据 |

## 5. 风险提示

- **版权**：openHZAU 等仓库为课程资料汇总，非开源许可，只能做目录对照与线索，不得整份搬运到本站；PlantVillage / PlantDoc 等数据集许可证不同，使用前逐一核对。
- **数据时效**：star 与仓库状态为 2026-12-29 检索值，后续变化以 GitHub 为准。
- **不要制造"本土化=换地名"**：本土化的核心是把课程口径、案例作物、地方问题（红壤酸化、油菜缺硼、稻田害虫）写进讲解与例题，而不是只改标题。