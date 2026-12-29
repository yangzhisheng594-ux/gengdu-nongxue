// 课程目录：结构与 Unimathity 的 /api/content/courses/?library=… 返回保持同构
// knowledge → chapters[].sections[]；exercise → exercises[].groups[].sections[]；cramming → cramming[].sections[]

export const GROUPS = ['农学基础课', '作物与土壤', '植保与统计']

export const COURSES = {
  knowledge: [
    {
      slug: 'model-atlas',
      title: '农科模型馆',
      english: 'Agri Model Atlas',
      subtitle: '3D 交互模型与看图自测',
      audience: '农学类专业基础 / 认形态、记结构',
      description: '把鱼类、水生经济动物、作物生育时期、植物器官、动植物细胞与细胞器、微生物与分子、绵羊、猪、奶牛、马、山羊等其他畜禽做成可旋转、可带标注的 3D 交互模型（CC0 写实模型），再配鱼类图鉴与看图自测，用来认形态、记结构。',
      group: '农学基础课',
      cover: { bg: '#d7e7ee', ink: '#173a4d', accent: '#c8751f', motif: 'fish' },
      chapters: [
        {
          num: '1', title: '水产鱼类',
          sections: [
            {
              num: '1.1', slug: 'fish-1-1', title: '鱼类外部形态 3D 模型', access: 'free',
              subsections: [
                { num: '1.1.1', title: '四种常见养殖鱼的外部形态' },
                { num: '1.1.2', title: '形态分区与可数性状' }
              ]
            },
            {
              num: '1.2', slug: 'fish-1-2', title: '常见养殖鱼类辨识', access: 'free',
              subsections: [
                { num: '1.2.1', title: '华中常见淡水养殖鱼 10 种' },
                { num: '1.2.2', title: '看图自测与错题回顾' }
              ]
            },
            {
              num: '1.3', slug: 'aquatic-1-3', title: '水生经济动物 3D 模型', access: 'free',
              subsections: [
                { num: '1.3.1', title: '甲壳类：蟹与龙虾' },
                { num: '1.3.2', title: '头足类、刺胞动物与海洋脊椎动物' }
              ]
            }
          ]
        },
        {
          num: '2', title: '植物与动物基础',
          sections: [
            {
              num: '2.1', slug: 'growth-2-1', title: '作物生长阶段 3D 模型', access: 'free',
              subsections: [
                { num: '2.1.1', title: '大豆的四个生育时期' },
                { num: '2.1.2', title: '玉米与小麦的生育时期' }
              ]
            },
            {
              num: '2.2', slug: 'cell-2-2', title: '动物细胞 3D 模型', access: 'free',
              subsections: [
                { num: '2.2.1', title: '动物细胞的亚显微结构' },
                { num: '2.2.2', title: '各细胞器的功能辨析' }
              ]
            },
            {
              num: '2.3', slug: 'cell-2-3', title: '植物细胞 3D 模型', access: 'free',
              subsections: [
                { num: '2.3.1', title: '植物细胞的亚显微结构' },
                { num: '2.3.2', title: '动植物细胞的比较' }
              ]
            },
            {
              num: '2.4', slug: 'chloroplast-2-4', title: '叶绿体 3D 模型', access: 'free',
              subsections: [
                { num: '2.4.1', title: '叶绿体的结构' },
                { num: '2.4.2', title: '光反应与暗反应的场所' }
              ]
            },
            {
              num: '2.5', slug: 'mitochondria-2-5', title: '线粒体 3D 模型', access: 'free',
              subsections: [
                { num: '2.5.1', title: '线粒体的结构' },
                { num: '2.5.2', title: '有氧呼吸的三个阶段与场所' }
              ]
            },
            {
              num: '2.6', slug: 'membrane-2-6', title: '细胞膜流动镶嵌模型 3D 模型', access: 'free',
              subsections: [
                { num: '2.6.1', title: '流动镶嵌模型的结构' },
                { num: '2.6.2', title: '细胞膜的功能' }
              ]
            },
            {
              num: '2.7', slug: 'growth-2-7', title: '作物生育时期 3D 模型（二）', access: 'free',
              subsections: [
                { num: '2.7.1', title: '水稻、棉花、甘蔗与马铃薯' },
                { num: '2.7.2', title: '番茄、向日葵、西瓜与草莓' }
              ]
            },
            {
              num: '2.8', slug: 'organs-2-8', title: '植物器官 3D 模型', access: 'free',
              subsections: [
                { num: '2.8.1', title: '叶与花：叶、郁金香' },
                { num: '2.8.2', title: '果实与种子：橡子、松果' }
              ]
            },
            {
              num: '2.9', slug: 'microbes-2-9', title: '微生物与分子 3D 模型', access: 'free',
              subsections: [
                { num: '2.9.1', title: '细菌、病毒与原核细胞' },
                { num: '2.9.2', title: 'DNA、蛋白质、神经元与血细胞' }
              ]
            }
          ]
        },
        {
          num: '3', title: '畜牧家畜',
          sections: [
            {
              num: '3.1', slug: 'sheep-3-1', title: '绵羊外貌与体尺 3D 模型', access: 'free',
              subsections: [
                { num: '3.1.1', title: '外貌部位与鉴定要点' },
                { num: '3.1.2', title: '体高、体长、胸围测量' }
              ]
            },
            {
              num: '3.2', slug: 'cow-3-2', title: '奶牛外貌与体尺 3D 模型', access: 'free',
              subsections: [
                { num: '3.2.1', title: '乳用牛外貌部位与鉴定要点' },
                { num: '3.2.2', title: '体高、体长、胸围测量' }
              ]
            },
            {
              num: '3.3', slug: 'pig-3-3', title: '猪外貌与体尺 3D 模型', access: 'free',
              subsections: [
                { num: '3.3.1', title: '外貌部位与鉴定要点' },
                { num: '3.3.2', title: '体尺测量与生产应用' }
              ]
            },
            {
              num: '3.4', slug: 'farmanimals-3-4', title: '其他畜禽外貌 3D 模型', access: 'free',
              subsections: [
                { num: '3.4.1', title: '马、驴与野牛' },
                { num: '3.4.2', title: '山羊、兔与天鹅' }
              ]
            }
          ]
        },
        {
          num: '4', title: '家禽',
          sections: [
            {
              num: '4.1', slug: 'chicken-4-1', title: '鸡外貌部位 3D 模型', access: 'free',
              subsections: [
                { num: '4.1.1', title: '鸡的外貌部位' },
                { num: '4.1.2', title: '冠、肉髯与羽色' }
              ]
            },
            {
              num: '4.2', slug: 'duck-4-2', title: '鸭外貌部位 3D 模型', access: 'free',
              subsections: [
                { num: '4.2.1', title: '鸭的外貌部位' },
                { num: '4.2.2', title: '绿头鸭的辨识特征' }
              ]
            }
          ]
        }
      ]
    },
    {
      slug: 'botany',
      title: '植物学',
      english: 'Botany',
      subtitle: '植物细胞、组织与器官',
      audience: '农学类大一基础课 / 期末复习',
      description: '从植物细胞的结构出发，讲清细胞壁、原生质体与后含物的识别要点，为后续的组织、器官与分类学习打底。',
      group: '农学基础课',
      cover: { bg: '#dfe9dc', ink: '#2c4a34', accent: '#c97a2b', motif: 'leaf' },
      chapters: [
        {
          num: '1', title: '植物细胞与组织',
          sections: [
            {
              num: '1.1', slug: 'bot-1-1', title: '植物细胞的结构与后含物', access: 'free',
              subsections: [
                { num: '1.1.1', title: '细胞壁与原生质体' },
                { num: '1.1.2', title: '细胞后含物的识别' }
              ]
            }
          ]
        }
      ]
    },
    {
      slug: 'plant-physiology',
      title: '植物生理学',
      english: 'Plant Physiology',
      subtitle: '水分、光合与逆境生理',
      audience: '农学类核心课 / 期末备考 / 考研',
      description: '围绕水分关系、光合作用两大主线，把水势、光响应曲线与碳同化途径讲成一套可计算的模型，配套交互图示与典型例题。',
      group: '农学基础课',
      cover: { bg: '#1f3159', ink: '#f3efe4', accent: '#e0a04a', motif: 'lightCurve' },
      chapters: [
        {
          num: '1', title: '植物的水分生理',
          sections: [
            {
              num: '1.1', slug: 'pp-1-1', title: '水势与细胞水分关系', access: 'free',
              subsections: [
                { num: '1.1.1', title: '水势的组成' },
                { num: '1.1.2', title: '水分流动方向的判断' }
              ]
            }
          ]
        },
        {
          num: '2', title: '植物的光合作用',
          sections: [
            {
              num: '2.1', slug: 'pp-2-1', title: '光响应曲线与光能利用', access: 'free',
              subsections: [
                { num: '2.1.1', title: '净光合速率与光补偿点' },
                { num: '2.1.2', title: '光饱和点与表观量子效率' }
              ]
            },
            {
              num: '2.2', slug: 'pp-2-2', title: '碳同化的三条途径', access: 'free',
              subsections: [
                { num: '2.2.1', title: 'C3 途径与光呼吸' },
                { num: '2.2.2', title: 'C4 途径与 CAM 途径' }
              ]
            }
          ]
        }
      ]
    },
    {
      slug: 'biochemistry',
      title: '生物化学',
      english: 'Biochemistry',
      subtitle: '酶、糖代谢与能量转换',
      audience: '农学类核心课 / 期末复习',
      description: '以酶促反应动力学为切口，讲清米氏方程、抑制剂类型与糖代谢的关键限速步骤。',
      group: '农学基础课',
      cover: { bg: '#e9d8c4', ink: '#5a3a1e', accent: '#b4531f', motif: 'enzyme' },
      chapters: [
        {
          num: '1', title: '酶与酶促反应',
          sections: [
            {
              num: '1.1', slug: 'bio-1-1', title: '酶促反应动力学与米氏方程', access: 'free',
              subsections: [
                { num: '1.1.1', title: '米氏方程与 Km 的物理意义' },
                { num: '1.1.2', title: '可逆抑制与不可逆抑制' }
              ]
            }
          ]
        }
      ]
    },
    {
      slug: 'genetics',
      title: '遗传学',
      english: 'Genetics',
      subtitle: '分离、自由组合与连锁互换',
      audience: '农学类核心课 / 期末备考 / 考研',
      description: '把孟德尔两定律与连锁互换统一到配子概率上，配合分离比模拟与典型计算题，覆盖农学类遗传学主要计算题型。',
      group: '农学基础课',
      cover: { bg: '#cfd8ea', ink: '#1f3159', accent: '#c8751f', motif: 'punnett' },
      chapters: [
        {
          num: '1', title: '孟德尔遗传',
          sections: [
            {
              num: '1.1', slug: 'gen-1-1', title: '分离定律', access: 'free',
              subsections: [
                { num: '1.1.1', title: '一对相对性状的杂交实验' },
                { num: '1.1.2', title: '分离定律的细胞学基础' }
              ]
            },
            {
              num: '1.2', slug: 'gen-1-2', title: '自由组合定律', access: 'free',
              subsections: [
                { num: '1.2.1', title: '两对相对性状的杂交实验' },
                { num: '1.2.2', title: '9:3:3:1 的变形与识别' }
              ]
            }
          ]
        },
        {
          num: '2', title: '连锁与互换',
          sections: [
            {
              num: '2.1', slug: 'gen-2-1', title: '交换值与遗传图距', access: 'free',
              subsections: [
                { num: '2.1.1', title: '完全连锁与不完全连锁' },
                { num: '2.1.2', title: '三点测交与基因定位' }
              ]
            }
          ]
        }
      ]
    },
    {
      slug: 'soil-fertilizer',
      title: '土壤肥料学',
      english: 'Soil Science & Fertilizer',
      subtitle: '土壤质地、酸碱性与养分管理',
      audience: '农学类核心课 / 期末复习',
      description: '从土壤三相与质地三角图入手，讲清土壤酸碱性的来源与调节，以及大量元素肥料的养分换算与施肥量计算。',
      group: '作物与土壤',
      cover: { bg: '#e7d3b3', ink: '#5a3a1e', accent: '#2f7a5a', motif: 'triangle' },
      chapters: [
        {
          num: '1', title: '土壤组成与质地',
          sections: [
            {
              num: '1.1', slug: 'soil-1-1', title: '土壤三相与质地分类', access: 'free',
              subsections: [
                { num: '1.1.1', title: '固相、液相与气相' },
                { num: '1.1.2', title: '质地三角图的读法' }
              ]
            }
          ]
        },
        {
          num: '2', title: '土壤化学性质',
          sections: [
            {
              num: '2.1', slug: 'soil-2-1', title: '土壤酸碱性及其调节', access: 'free',
              subsections: [
                { num: '2.1.1', title: '土壤酸的来源' },
                { num: '2.1.2', title: '酸性土与碱性土的改良' }
              ]
            }
          ]
        },
        {
          num: '3', title: '肥料与施肥',
          sections: [
            {
              num: '3.1', slug: 'soil-3-1', title: '养分换算与施肥量计算', access: 'free',
              subsections: [
                { num: '3.1.1', title: 'N、P₂O₅、K₂O 的换算' },
                { num: '3.1.2', title: '施肥量计算' }
              ]
            }
          ]
        }
      ]
    },
    {
      slug: 'crop-cultivation',
      title: '作物栽培学',
      english: 'Crop Cultivation',
      subtitle: '产量构成与水稻、油菜栽培',
      audience: '农学类核心课 / 期末备考',
      description: '以产量构成因素与源库流为主线，串联水稻、油菜两大华中主栽作物的生育规律与田间管理要点。',
      group: '作物与土壤',
      cover: { bg: '#c9dbc5', ink: '#25503a', accent: '#c8751f', motif: 'rice' },
      chapters: [
        {
          num: '1', title: '作物产量与生育',
          sections: [
            {
              num: '1.1', slug: 'crop-1-1', title: '产量构成因素与源库流', access: 'free',
              subsections: [
                { num: '1.1.1', title: '产量构成因素' },
                { num: '1.1.2', title: '源、库、流的关系' }
              ]
            }
          ]
        },
        {
          num: '2', title: '主要作物栽培',
          sections: [
            {
              num: '2.1', slug: 'crop-2-1', title: '水稻生育期与水分管理', access: 'free',
              subsections: [
                { num: '2.1.1', title: '生育期的划分' },
                { num: '2.1.2', title: '分蘖与晒田' }
              ]
            },
            {
              num: '2.2', slug: 'crop-2-2', title: '油菜生长发育与栽培', access: 'free',
              subsections: [
                { num: '2.2.1', title: '油菜的生育时期' },
                { num: '2.2.2', title: '育苗移栽与硼肥' }
              ]
            }
          ]
        }
      ]
    },
    {
      slug: 'plant-protection',
      title: '植物保护学',
      english: 'Plant Protection',
      subtitle: '病害三角、昆虫口器与综合防治',
      audience: '农学类核心课 / 期末复习',
      description: '把植物病理学与农业昆虫学的基础概念放在同一张图里：病害三角、柯赫法则、口器类型与为害状，落到综合防治。',
      group: '植保与统计',
      cover: { bg: '#d9d2e6', ink: '#3a2a55', accent: '#b4531f', motif: 'leafSpot' },
      chapters: [
        {
          num: '1', title: '植物病理学基础',
          sections: [
            {
              num: '1.1', slug: 'prot-1-1', title: '病害三角与柯赫法则', access: 'free',
              subsections: [
                { num: '1.1.1', title: '病害三角' },
                { num: '1.1.2', title: '柯赫法则的四个步骤' }
              ]
            }
          ]
        },
        {
          num: '2', title: '农业昆虫学基础',
          sections: [
            {
              num: '2.1', slug: 'prot-2-1', title: '昆虫口器与为害状', access: 'free',
              subsections: [
                { num: '2.1.1', title: '口器的类型' },
                { num: '2.1.2', title: '为害状与防治思路' }
              ]
            }
          ]
        }
      ]
    },
    {
      slug: 'biostatistics',
      title: '田间试验与生物统计',
      english: 'Field Experiment & Biostatistics',
      subtitle: '试验三原则与显著性检验',
      audience: '农学类核心课 / 毕业设计必备',
      description: '讲清田间试验的误差来源与三条基本原则，掌握平均数比较、t 检验与田间试验结果的书写方式。',
      group: '植保与统计',
      cover: { bg: '#e6d6d1', ink: '#4a2c2a', accent: '#2f6a8a', motif: 'normal' },
      chapters: [
        {
          num: '1', title: '田间试验设计',
          sections: [
            {
              num: '1.1', slug: 'stat-1-1', title: '试验误差与三条基本原则', access: 'free',
              subsections: [
                { num: '1.1.1', title: '试验误差的来源' },
                { num: '1.1.2', title: '重复、随机与局部控制' }
              ]
            }
          ]
        },
        {
          num: '2', title: '统计推断',
          sections: [
            {
              num: '2.1', slug: 'stat-2-1', title: '平均数比较与 t 检验', access: 'free',
              subsections: [
                { num: '2.1.1', title: '标准误与 t 统计量' },
                { num: '2.1.2', title: '成组设计与配对设计' }
              ]
            }
          ]
        }
      ]
    }
  ],

  exercise: [
    {
      slug: 'plant-physiology',
      title: '植物生理学',
      subtitle: '按章编排，每章分基础、专题、综合',
      description: '每个页面讲一类问题：先列前置知识并链接到讲义，再给方法与练习。',
      group: '农学基础课',
      cover: { bg: '#1f3159', ink: '#f3efe4', accent: '#e0a04a', motif: 'lightCurve' },
      exercises: [
        {
          num: '1', title: '光合作用', groups: [
            {
              num: '1.1', title: '光合作用基础', sections: [
                { num: '1.1.1', slug: 'ex-pp-1-1', title: '光响应曲线的参数判读', access: 'free' },
                { num: '1.1.2', slug: 'ex-pp-1-2', title: '表观量子效率与呼吸速率', access: 'free' }
              ]
            }
          ]
        },
        {
          num: '2', title: '水分生理', groups: [
            {
              num: '2.1', title: '水势基础', sections: [
                { num: '2.1.1', slug: 'ex-pp-2-1', title: '水势计算与水流方向', access: 'free' }
              ]
            }
          ]
        }
      ]
    },
    {
      slug: 'genetics',
      title: '遗传学',
      subtitle: '按章编排，每章分基础、专题、综合',
      description: '每个页面讲一类问题：先列前置知识并链接到讲义，再给方法与练习。',
      group: '农学基础课',
      cover: { bg: '#cfd8ea', ink: '#1f3159', accent: '#c8751f', motif: 'punnett' },
      exercises: [
        {
          num: '1', title: '孟德尔遗传', groups: [
            {
              num: '1.1', title: '分离与自由组合', sections: [
                { num: '1.1.1', slug: 'ex-gen-1-1', title: '分离比与概率计算', access: 'free' }
              ]
            }
          ]
        },
        {
          num: '2', title: '连锁与互换', groups: [
            {
              num: '2.1', title: '交换值', sections: [
                { num: '2.1.1', slug: 'ex-gen-2-1', title: '交换值与图距计算', access: 'free' }
              ]
            }
          ]
        }
      ]
    }
  ],

  cramming: [
    {
      slug: 'plant-physiology',
      title: '植物生理学',
      subtitle: '',
      description: '',
      group: '农学基础课',
      cover: { bg: '#1f3159', ink: '#f3efe4', accent: '#e0a04a', motif: 'lightCurve' },
      cramming: [
        {
          num: '1', title: '光合与水分', sections: [
            { num: '1.1', slug: 'cram-pp-1-1', title: '光响应曲线三步判读', access: 'free', subsections: [] },
            { num: '1.2', slug: 'cram-pp-1-2', title: '水势计算通法', access: 'free', subsections: [] }
          ]
        }
      ]
    },
    {
      slug: 'genetics',
      title: '遗传学',
      subtitle: '',
      description: '',
      group: '农学基础课',
      cover: { bg: '#cfd8ea', ink: '#1f3159', accent: '#c8751f', motif: 'punnett' },
      cramming: [
        {
          num: '1', title: '遗传比', sections: [
            { num: '1.1', slug: 'cram-gen-1-1', title: '9:3:3:1 变式一眼识别', access: 'free', subsections: [] }
          ]
        }
      ]
    }
  ]
}

// —— 目录派生工具 ——

// 把课程目录拍平成：章节列表 + 小节列表（供侧边栏与上下翻页使用）
export function flattenCourse(library, course) {
  const chapters = []
  if (library === 'knowledge') chapters.push(...(course.chapters || []))
  if (library === 'exercise') {
    for (const ex of course.exercises || []) {
      chapters.push(...(ex.groups || []).map((g) => ({ num: g.num, title: g.title, sections: g.sections || [] })))
    }
  }
  if (library === 'cramming') {
    chapters.push(...(course.cramming || []).map((c) => ({ num: c.num, title: c.title, sections: c.sections || [] })))
  }
  const items = []
  for (const ch of chapters) {
    for (const sec of ch.sections || []) items.push({ ...sec, chapterNum: ch.num, chapterTitle: ch.title })
  }
  return { chapters, items }
}

export function findCourse(library, slug) {
  return (COURSES[library] || []).find((c) => c.slug === slug) || null
}

export function findSection(library, course, slug) {
  const { items } = flattenCourse(library, course)
  return items.find((s) => s.slug === slug) || null
}