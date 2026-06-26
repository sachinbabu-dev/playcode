export function formatPython(code) {
  const lines = code.split('\n')
  const out = []
  let blankRun = 0

  for (let raw of lines) {
    const line = raw.trimEnd().replace(/;+$/, '')

    if (!line.trim()) {
      blankRun++
      if (blankRun <= 2) out.push('')
      continue
    }
    blankRun = 0

    const m = line.match(/^(\s*)(.*)$/)
    const indent = m[1].replace(/\t/g, '    ')
    const body = formatBody(m[2])
    out.push(indent + body)
  }

  while (out.length && !out[out.length - 1].trim()) out.pop()

  return out.join('\n') + '\n'
}

function formatBody(line) {
  // Split into code / string-literal / comment segments so we only touch code
  const segs = []
  const re = /("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#.*$)/g
  let last = 0, m

  while ((m = re.exec(line)) !== null) {
    if (m.index > last) segs.push({ s: line.slice(last, m.index), str: false })
    segs.push({ s: m[0], str: true })
    last = re.lastIndex
  }
  if (last < line.length) segs.push({ s: line.slice(last), str: false })

  return segs.map(({ s, str }) => (str ? s : fmtCode(s))).join('')
}

function fmtCode(code) {
  // Spaces around augmented assignment and comparison operators
  code = code.replace(
    /[ \t]*(==|!=|<=|>=|\+=|-=|\*\*=|\*=|\/\/=|\/=|%=|&=|\|=|\^=)[ \t]*/g,
    ' $1 '
  )
  // Spaces after commas
  code = code.replace(/,[ \t]*/g, ', ')
  // Collapse multiple spaces (but not leading indent — this fn only gets body)
  code = code.replace(/[ \t]{2,}/g, ' ')
  return code
}
