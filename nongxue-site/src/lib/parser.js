// 讲义模板解析：与 Unimathity 的 .math.md 指令格式保持一致的子集
// @chapter 1 | 植物的水分生理
// @section 1.1 | 水势与细胞水分关系
// @subsection 1.1.1 | 水势的组成
// @text / @def 1.1 | 名称 / @theorem 1.1 | 名称 / @problem 例题 1.1 | 计算题 | 基础 | 考点 |
// @solution 解 / @interactive 光响应 | 光强与净光合速率（下一行 src: …）

const DIRECTIVE = /^@([A-Za-z]+)\s*(.*)$/

export function splitArgs(arg) {
  return arg.split('|').map((s) => s.trim()).filter((s) => s.length > 0)
}

export function parseTemplate(src) {
  const lines = String(src || '').replace(/\r\n/g, '\n').split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i].trimEnd()
    if (line.startsWith('@')) {
      const m = line.match(DIRECTIVE)
      if (m) {
        const kind = m[1].toLowerCase()
        const arg = m[2].trim()
        const body = []
        i++
        while (i < lines.length && !lines[i].trimStart().startsWith('@')) {
          body.push(lines[i])
          i++
        }
        const b = makeBlock(kind, arg, body.join('\n').trim())
        if (b) blocks.push(b)
        continue
      }
    }
    i++
  }
  // R1：兼容「@容器行 + 下一块 @text 放正文」的旧写法：正文并入容器，原 @text 块留占位不渲染（保持块下标不变，收藏 id 不位移）
  const CONTAINERS = ['def', 'theorem', 'lemma', 'corollary', 'note', 'problem']
  for (let k = 0; k < blocks.length; k++) {
    const b = blocks[k]
    const next = blocks[k + 1]
    if (CONTAINERS.includes(b.type) && !b.text && next && next.type === 'text') {
      b.text = next.text
      blocks[k + 1] = { type: 'merged' }
    }
  }
  return blocks
}

function makeBlock(kind, arg, body) {
  const args = splitArgs(arg)
  switch (kind) {
    case 'chapter':
      return { type: 'chapter', num: args[0] || '', title: args[1] || '', text: body }
    case 'section':
      return { type: 'section', num: args[0] || '', title: args[1] || '', text: body }
    case 'subsection':
      return { type: 'subsection', num: args[0] || '', title: args[1] || '', text: body }
    case 'text':
      return { type: 'text', text: arg ? arg + '\n' + body : body }
    case 'def':
    case 'theorem':
    case 'lemma':
    case 'corollary':
    case 'note':
      return { type: kind, num: args[0] || '', name: args[1] || '', text: body }
    case 'problem':
      return {
        type: 'problem',
        label: args[0] || '例题',
        category: args[1] || '',
        level: args[2] || '',
        tag: args[3] || '',
        text: body
      }
    case 'solution':
      return { type: 'solution', title: args[0] || '解', text: body }
    case 'interactive': {
      let src = ''
      let note = ''
      for (const l of body.split('\n')) {
        const mm = l.match(/^\s*(src|scene|note|h)\s*[:：]\s*(.+)$/)
        if (mm) {
          if (mm[1] === 'src' || mm[1] === 'scene') src = mm[2].trim()
          if (mm[1] === 'note') note = mm[2].trim()
        }
      }
      return { type: 'interactive', kind: args[0] || '', title: args[1] || '', src, note }
    }
    default:
      return null
  }
}

export function buildToc(blocks) {
  const toc = []
  for (const b of blocks) {
    if (b.type === 'chapter') toc.push({ level: 0, num: b.num, title: b.title })
    if (b.type === 'section') toc.push({ level: 1, num: b.num, title: b.title })
    if (b.type === 'subsection') toc.push({ level: 2, num: b.num, title: b.title })
  }
  return toc
}