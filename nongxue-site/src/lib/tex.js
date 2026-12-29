import katex from 'katex'

export function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function katexHtml(tex, display = false) {
  try {
    return katex.renderToString(tex.trim(), {
      displayMode: display,
      throwOnError: false,
      strict: 'ignore',
      trust: false
    })
  } catch {
    return escapeHtml(tex)
  }
}

// 行内：$…$、$$…$$、**加粗**、`代码`
export function renderInline(text) {
  let out = ''
  let i = 0
  const pushPlain = (s) => {
    out += escapeHtml(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
  }
  while (i < text.length) {
    if (text.startsWith('$$', i)) {
      const end = text.indexOf('$$', i + 2)
      if (end > -1) {
        out += katexHtml(text.slice(i + 2, end), true)
        i = end + 2
        continue
      }
    }
    if (text[i] === '$') {
      const end = text.indexOf('$', i + 1)
      if (end > i + 1) {
        out += katexHtml(text.slice(i + 1, end), false)
        i = end + 1
        continue
      }
    }
    if (text.startsWith('**', i)) {
      const end = text.indexOf('**', i + 2)
      if (end > -1) {
        out += '<strong>' + renderInline(text.slice(i + 2, end).replace(/\*\*/g, '')) + '</strong>'
        i = end + 2
        continue
      }
    }
    let j = i + 1
    while (j < text.length && text[j] !== '$' && !text.startsWith('**', j)) j++
    pushPlain(text.slice(i, j))
    i = j
  }
  return out
}

// 把 @text / @def 的正文切成段落、列表、表格
export function renderBody(text) {
  const chunks = String(text || '').replace(/\r\n/g, '\n').split(/\n{2,}/).map((s) => s.trim()).filter(Boolean)
  const html = []
  for (const chunk of chunks) {
    const lines = chunk.split('\n')
    if (lines.every((l) => /^\s*[-•]\s+/.test(l))) {
      html.push('<ul>' + lines.map((l) => '<li>' + renderInline(l.replace(/^\s*[-•]\s+/, '')) + '</li>').join('') + '</ul>')
      continue
    }
    if (lines[0].trim().startsWith('|')) {
      html.push(renderTable(lines))
      continue
    }
    html.push('<p>' + lines.map((l) => renderInline(l.trim())).join('<br>') + '</p>')
  }
  return html.join('\n')
}

function renderTable(lines) {
  const rows = lines.map((l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim()))
  const isSep = (r) => r.every((c) => /^:?-{2,}:?$/.test(c))
  let html = '<table class="tpl-table">'
  let headDone = false
  for (const r of rows) {
    if (isSep(r)) continue
    if (!headDone) {
      html += '<thead><tr>' + r.map((c) => '<th>' + renderInline(c) + '</th>').join('') + '</tr></thead><tbody>'
      headDone = true
    } else {
      html += '<tr>' + r.map((c) => '<td>' + renderInline(c) + '</td>').join('') + '</tr>'
    }
  }
  return html + '</tbody></table>'
}

// 把“解”的正文拆成 思路 / 推导 / 结论 三个带标签的段
export function splitSolution(text) {
  const out = []
  let cur = { label: '', text: '' }
  for (const line of String(text || '').replace(/\r\n/g, '\n').split('\n')) {
    const m = line.match(/^(思路|推导|结论|解析|证明|答案)\s*[:：]?\s*(.*)$/)
    if (m) {
      if (cur.text.trim() || cur.label) out.push({ label: cur.label, text: cur.text.trim() })
      cur = { label: m[1], text: m[2] }
    } else {
      cur.text += (cur.text ? '\n' : '') + line
    }
  }
  if (cur.text.trim() || cur.label) out.push({ label: cur.label, text: cur.text.trim() })
  return out
}