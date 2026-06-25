export async function runJavaScript(code) {
  const logs = []
  const output = []

  const sandbox = {
    console: {
      log: (...args) => {
        const text = args.map(a => serialize(a)).join(' ')
        logs.push({ type: 'log', text })
        output.push({ type: 'log', text })
      },
      error: (...args) => {
        const text = args.map(a => serialize(a)).join(' ')
        logs.push({ type: 'error', text })
        output.push({ type: 'error', text })
      },
      warn: (...args) => {
        const text = args.map(a => serialize(a)).join(' ')
        logs.push({ type: 'warn', text })
        output.push({ type: 'warn', text })
      },
      info: (...args) => {
        const text = args.map(a => serialize(a)).join(' ')
        logs.push({ type: 'log', text })
        output.push({ type: 'log', text })
      },
    },
  }

  try {
    const fn = new Function('console', code)
    const result = fn(sandbox.console)
    if (result !== undefined) {
      output.push({ type: 'log', text: `→ ${serialize(result)}` })
    }
    if (output.length === 0) {
      output.push({ type: 'log', text: '(no output)' })
    }
  } catch (err) {
    output.push({ type: 'error', text: `${err.constructor.name}: ${err.message}` })
    logs.push({ type: 'error', text: `${err.constructor.name}: ${err.message}` })
  }

  return { output, logs }
}

export async function runPython(code) {
  const output = []
  const logs = []

  try {
    const result = interpretPython(code)
    result.forEach(line => {
      output.push(line)
      logs.push(line)
    })
    if (output.length === 0) {
      output.push({ type: 'log', text: '(no output)' })
    }
  } catch (err) {
    output.push({ type: 'error', text: err.message })
    logs.push({ type: 'error', text: err.message })
  }

  return { output, logs }
}

function serialize(val) {
  if (val === null) return 'None'
  if (val === undefined) return 'undefined'
  if (typeof val === 'string') return val
  if (typeof val === 'boolean') return val ? 'True' : 'False'
  if (typeof val === 'number') return String(val)
  if (val instanceof Error) return val.message
  if (Array.isArray(val)) return '[' + val.map(serialize).join(', ') + ']'
  try {
    return JSON.stringify(val, null, 0)
  } catch {
    return String(val)
  }
}

// Minimal Python interpreter for print() statements + basic math
function interpretPython(code) {
  const lines = code.split('\n')
  const output = []
  const variables = {}

  // We use a simple approach: execute print() calls via pattern matching
  // For real execution we'd use Pyodide, but for now do simple eval via JS transpilation
  const printRegex = /^\s*print\s*\((.+)\)\s*$/

  // Try to find and evaluate print statements with variable context
  // Build a minimal execution context
  try {
    const jsCode = transpilePythonToJS(code)
    const logs = []
    const mockConsole = {
      log: (...args) => logs.push({ type: 'log', text: args.map(serialize).join(' ') }),
      error: (...args) => logs.push({ type: 'error', text: args.map(serialize).join(' ') }),
    }
    const fn = new Function('console', jsCode)
    fn(mockConsole)
    return logs
  } catch (err) {
    return [{ type: 'error', text: `SyntaxError or RuntimeError: ${err.message}` }]
  }
}

function transpilePythonToJS(code) {
  let js = code

  // Convert Python # comments to JS // comments — must be first to avoid
  // other regex patterns matching inside comment text
  js = js.replace(/^(\s*)#(.*)$/gm, '$1//$2')

  // Replace Python print with console.log
  js = js.replace(/\bprint\s*\(/g, 'console.log(')

  // Replace Python True/False/None
  js = js.replace(/\bTrue\b/g, 'true')
  js = js.replace(/\bFalse\b/g, 'false')
  js = js.replace(/\bNone\b/g, 'null')

  // Replace Python 'and'/'or'/'not' with JS equivalents
  js = js.replace(/\band\b/g, '&&')
  js = js.replace(/\bor\b/g, '||')
  js = js.replace(/\bnot\b/g, '!')

  // Replace Python f-strings f"...{var}..." -> template literals
  js = js.replace(/f"([^"]*)"/g, (_, content) => {
    const converted = content.replace(/\{([^}]+)\}/g, '${$1}')
    return '`' + converted + '`'
  })
  js = js.replace(/f'([^']*)'/g, (_, content) => {
    const converted = content.replace(/\{([^}]+)\}/g, '${$1}')
    return '`' + converted + '`'
  })

  // .append( -> .push(
  js = js.replace(/\.append\s*\(/g, '.push(')
  // len(x) -> x.length
  js = js.replace(/\blen\s*\(\s*(\w+)\s*\)/g, '$1.length')
  // range(n) / range(start, end)
  js = js.replace(/\brange\s*\(\s*(\w+)\s*\)/g, 'Array.from({length:$1},(_,i)=>i)')
  js = js.replace(/\brange\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)/g, 'Array.from({length:$2-$1},(_,i)=>i+$1)')

  // enumerate(x) -> entries with integer index
  js = js.replace(/\benumerate\s*\(([^)]+)\)/g, '$1.map((v,i)=>[i,v])')

  // Python def -> JS function
  js = js.replace(/^(\s*)def\s+(\w+)\s*\(([^)]*)\)\s*:/gm, '$1function $2($3) {')

  // Python class -> JS class
  js = js.replace(/^(\s*)class\s+(\w+)\s*:/gm, '$1class $2 {')
  js = js.replace(/^(\s*)class\s+(\w+)\s*\(([^)]*)\)\s*:/gm, '$1class $2 extends $3 {')

  // Python if/elif/else/while
  js = js.replace(/^(\s*)if\s+(.+):\s*$/gm, '$1if ($2) {')
  js = js.replace(/^(\s*)elif\s+(.+):\s*$/gm, '$1} else if ($2) {')
  js = js.replace(/^(\s*)else\s*:\s*$/gm, '$1} else {')
  js = js.replace(/^(\s*)while\s+(.+):\s*$/gm, '$1while ($2) {')

  // for loop — handles both single var and tuple unpacking (for i, x in ...)
  js = js.replace(/^(\s*)for\s+([\w\s,]+)\s+in\s+(.+):\s*$/gm, (_, indent, vars, iter) => {
    const trimmed = vars.trim()
    const jsVar = trimmed.includes(',') ? `[${trimmed}]` : trimmed
    return `${indent}for (const ${jsVar} of ${iter}) {`
  })

  // Handle indentation-based block endings by inserting closing braces
  js = addClosingBraces(js)

  // Python list/dict equality: x == [...] or x == {...} -> deep compare via JSON
  js = js.replace(/(\w+)\s*==\s*(\[[\s\S]*?\]|\{[\s\S]*?\})/g,
    'JSON.stringify($1) === JSON.stringify($2)')
  js = js.replace(/(\w+)\s*!=\s*(\[[\s\S]*?\]|\{[\s\S]*?\})/g,
    'JSON.stringify($1) !== JSON.stringify($2)')

  return js
}

function addClosingBraces(code) {
  const lines = code.split('\n')
  const result = []
  const indentStack = [0]

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trimStart()
    if (!trimmed) {
      result.push(line)
      continue
    }
    const indent = line.length - trimmed.length
    const prevIndent = indentStack[indentStack.length - 1]

    if (indent < prevIndent) {
      while (indentStack.length > 1 && indentStack[indentStack.length - 1] > indent) {
        indentStack.pop()
        const closingIndent = ' '.repeat(indentStack[indentStack.length - 1])
        result.push(closingIndent + '}')
      }
    }

    if (line.endsWith('{')) {
      indentStack.push(indent + 2)
    }

    result.push(line)
  }

  while (indentStack.length > 1) {
    indentStack.pop()
    const closingIndent = ' '.repeat(indentStack[indentStack.length - 1])
    result.push(closingIndent + '}')
  }

  return result.join('\n')
}
