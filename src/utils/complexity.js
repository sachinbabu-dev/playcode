export function analyzeComplexity(code, language) {
  if (!code || code.trim().length < 20) {
    return { time: null, space: null, notes: [] }
  }

  const time = detectTimeComplexity(code)
  const space = detectSpaceComplexity(code)
  const notes = generateNotes(code, time, space, language)

  return { time, space, notes }
}

function detectTimeComplexity(code) {
  const lines = code.split('\n').map(l => l.trim()).filter(Boolean)

  // Count loop nesting depth
  let maxNestDepth = 0
  let nestDepth = 0

  const loopPattern = /\b(for|while)\b/
  const funcPattern = /\b(function\s+\w+|def\s+\w+|\w+\s*=\s*(?:function|\(.*\)\s*=>))/

  // Track brace/indent depth
  for (const line of lines) {
    if (loopPattern.test(line)) {
      nestDepth++
      maxNestDepth = Math.max(maxNestDepth, nestDepth)
    }
    // Closing braces reduce depth
    const opens = (line.match(/\{/g) || []).length
    const closes = (line.match(/\}/g) || []).length
    nestDepth = Math.max(0, nestDepth + opens - closes - (loopPattern.test(line) ? 1 : 0))
  }

  // Check for recursive calls
  const funcNames = extractFunctionNames(code)
  const isRecursive = funcNames.some(name => {
    const bodyRegex = new RegExp(`\\b${name}\\s*\\(`, 'g')
    const matches = code.match(bodyRegex) || []
    return matches.length > 1
  })

  // Check for common patterns
  const hasBinarySearch = /Math\.floor|mid\s*=|lo\s*=|hi\s*=|left\s*=|right\s*=/.test(code) && loopPattern.test(code)
  const hasSorting = /\.sort\s*\(|sorted\s*\(/.test(code)
  const hasHashMap = /new Map|new Set|{}\s*|= {}/i.test(code) || /\{\}/i.test(code)
  const hasDPMemo = /memo|cache|dp\[|dp\s*=\s*\[/.test(code)

  if (isRecursive) {
    if (hasBinarySearch || /2\s*\*\s*(left|right|mid|lo|hi)|\/\s*2/.test(code)) {
      return 'O(log n)'
    }
    if (hasDPMemo) return 'O(n)'
    return 'O(2ⁿ)'
  }

  if (maxNestDepth >= 3) return 'O(n³)'
  if (maxNestDepth >= 2) return 'O(n²)'

  if (hasBinarySearch && maxNestDepth <= 1) return 'O(log n)'
  if (hasSorting && maxNestDepth <= 1) return 'O(n log n)'

  if (maxNestDepth >= 1) return 'O(n)'

  // Check for simple operations only
  const hasLoop = loopPattern.test(code)
  if (!hasLoop) return 'O(1)'

  return 'O(n)'
}

function detectSpaceComplexity(code) {
  const hasMatrix = /\[\s*\[|\[\s*new Array|Array\.from.*Array/.test(code)
  const hasMap = /new Map|new Set/.test(code)
  const hasExtraArray = /=\s*\[\s*\]|=\s*\[\s*\.\.\./.test(code)
  const hasDP2D = /dp\s*=\s*\[\s*\[|Array\.from.*fill.*\[/.test(code)

  const funcNames = extractFunctionNames(code)
  const isRecursive = funcNames.some(name => {
    const bodyRegex = new RegExp(`\\b${name}\\s*\\(`, 'g')
    const matches = code.match(bodyRegex) || []
    return matches.length > 1
  })

  if (hasDP2D || hasMatrix) return 'O(n²)'
  if (hasMap || hasExtraArray) return 'O(n)'
  if (isRecursive) return 'O(n)'

  return 'O(1)'
}

function extractFunctionNames(code) {
  const names = []
  const jsFunc = code.matchAll(/function\s+(\w+)\s*\(/g)
  for (const m of jsFunc) names.push(m[1])
  const arrowFunc = code.matchAll(/const\s+(\w+)\s*=\s*(?:\([^)]*\)|[^=])\s*=>/g)
  for (const m of arrowFunc) names.push(m[1])
  const pyFunc = code.matchAll(/def\s+(\w+)\s*\(/g)
  for (const m of pyFunc) names.push(m[1])
  return names
}

function generateNotes(code, time, space, language) {
  const notes = []

  if (time === 'O(n²)') {
    notes.push('Nested loops detected — consider using a hash map to reduce to O(n)')
  }
  if (time === 'O(2ⁿ)') {
    notes.push('Exponential recursion — add memoization to reduce to O(n)')
  }
  if (time === 'O(n log n)') {
    notes.push('.sort() has O(n log n) — optimal for comparison-based sorting')
  }
  if (time === 'O(log n)') {
    notes.push('Binary search pattern detected — excellent efficiency!')
  }
  if (time === 'O(1)' && space === 'O(1)') {
    notes.push('Constant time and space — this is optimal!')
  }
  if (/new Map|new Set/.test(code)) {
    notes.push('HashMap/HashSet gives O(1) average lookup time')
  }
  if (/\.sort\s*\(|sorted\s*\(/.test(code)) {
    notes.push('Built-in sort uses Timsort: O(n log n) worst case')
  }
  if (space === 'O(n²)') {
    notes.push('2D array detected — uses O(n²) memory, consider optimization')
  }

  return notes.slice(0, 3)
}
