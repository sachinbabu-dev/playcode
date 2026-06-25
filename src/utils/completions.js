import { snippetCompletion, completeFromList, autocompletion } from '@codemirror/autocomplete'

// ─── JavaScript snippets ────────────────────────────────────────────────────

const JS_SNIPPETS = [
  // console
  snippetCompletion('console.log(${value})', { label: 'console.log', detail: 'log to console', type: 'function', boost: 10 }),
  snippetCompletion('console.error(${value})', { label: 'console.error', detail: 'log error', type: 'function' }),
  snippetCompletion('console.warn(${value})', { label: 'console.warn', detail: 'log warning', type: 'function' }),
  snippetCompletion('console.table(${value})', { label: 'console.table', detail: 'log table', type: 'function' }),

  // loops
  snippetCompletion(
    'for (let ${i} = 0; ${i} < ${n}; ${i}++) {\n\t${}\n}',
    { label: 'for', detail: 'for loop (index)', type: 'keyword', boost: 9 }
  ),
  snippetCompletion(
    'for (const ${item} of ${iterable}) {\n\t${}\n}',
    { label: 'forof', detail: 'for...of loop', type: 'keyword', boost: 8 }
  ),
  snippetCompletion(
    'for (const ${key} in ${object}) {\n\t${}\n}',
    { label: 'forin', detail: 'for...in loop', type: 'keyword' }
  ),
  snippetCompletion(
    '${array}.forEach((${item}) => {\n\t${}\n})',
    { label: 'forEach', detail: 'array forEach', type: 'method', boost: 7 }
  ),
  snippetCompletion(
    'while (${condition}) {\n\t${}\n}',
    { label: 'while', detail: 'while loop', type: 'keyword' }
  ),

  // functions
  snippetCompletion(
    'function ${name}(${params}) {\n\t${}\n}',
    { label: 'function', detail: 'function declaration', type: 'keyword', boost: 9 }
  ),
  snippetCompletion(
    'const ${name} = (${params}) => {\n\t${}\n}',
    { label: 'arrow', detail: 'arrow function', type: 'keyword', boost: 8 }
  ),
  snippetCompletion(
    'const ${name} = (${params}) => ${}',
    { label: 'arrowshort', detail: 'arrow function (expression)', type: 'keyword' }
  ),

  // conditionals
  snippetCompletion(
    'if (${condition}) {\n\t${}\n}',
    { label: 'if', detail: 'if statement', type: 'keyword', boost: 9 }
  ),
  snippetCompletion(
    'if (${condition}) {\n\t${}\n} else {\n\t${}\n}',
    { label: 'ifelse', detail: 'if...else statement', type: 'keyword', boost: 8 }
  ),
  snippetCompletion(
    'switch (${value}) {\n\tcase ${a}:\n\t\t${}\n\t\tbreak\n\tdefault:\n\t\tbreak\n}',
    { label: 'switch', detail: 'switch statement', type: 'keyword' }
  ),

  // array methods
  snippetCompletion(
    '${array}.map((${item}) => ${})',
    { label: 'map', detail: 'array map', type: 'method', boost: 7 }
  ),
  snippetCompletion(
    '${array}.filter((${item}) => ${})',
    { label: 'filter', detail: 'array filter', type: 'method', boost: 7 }
  ),
  snippetCompletion(
    '${array}.reduce((${acc}, ${cur}) => {\n\t${}\n\treturn ${acc}\n}, ${initial})',
    { label: 'reduce', detail: 'array reduce', type: 'method' }
  ),
  snippetCompletion(
    '${array}.find((${item}) => ${})',
    { label: 'find', detail: 'array find', type: 'method' }
  ),
  snippetCompletion(
    '${array}.some((${item}) => ${})',
    { label: 'some', detail: 'array some', type: 'method' }
  ),
  snippetCompletion(
    '${array}.every((${item}) => ${})',
    { label: 'every', detail: 'array every', type: 'method' }
  ),
  snippetCompletion(
    '${array}.sort((${a}, ${b}) => ${a} - ${b})',
    { label: 'sort', detail: 'array sort', type: 'method' }
  ),

  // data structures
  snippetCompletion(
    'const ${map} = new Map()',
    { label: 'Map', detail: 'new Map', type: 'class', boost: 6 }
  ),
  snippetCompletion(
    'const ${set} = new Set()',
    { label: 'Set', detail: 'new Set', type: 'class', boost: 6 }
  ),
  snippetCompletion(
    'const ${arr} = new Array(${n}).fill(${val})',
    { label: 'Array.fill', detail: 'create filled array', type: 'function' }
  ),
  snippetCompletion(
    'const ${arr} = Array.from({length: ${n}}, (_, ${i}) => ${})',
    { label: 'Array.from', detail: 'create array with generator', type: 'function' }
  ),

  // declarations
  snippetCompletion('const ${name} = ${}', { label: 'const', detail: 'constant', type: 'keyword', boost: 5 }),
  snippetCompletion('let ${name} = ${}', { label: 'let', detail: 'variable', type: 'keyword', boost: 5 }),

  // try/catch
  snippetCompletion(
    'try {\n\t${}\n} catch (${err}) {\n\tconsole.error(${err})\n}',
    { label: 'trycatch', detail: 'try...catch', type: 'keyword' }
  ),

  // LeetCode patterns
  snippetCompletion(
    'const ${map} = new Map()\nfor (const ${item} of ${arr}) {\n\t${map}.set(${item}, (${map}.get(${item}) || 0) + 1)\n}',
    { label: 'freq-map', detail: 'frequency map pattern', type: 'text', boost: 5 }
  ),
  snippetCompletion(
    'let ${left} = 0, ${right} = ${arr}.length - 1\nwhile (${left} <= ${right}) {\n\tconst ${mid} = Math.floor((${left} + ${right}) / 2)\n\tif (${arr}[${mid}] === ${target}) return ${mid}\n\telse if (${arr}[${mid}] < ${target}) ${left} = ${mid} + 1\n\telse ${right} = ${mid} - 1\n}\nreturn -1',
    { label: 'binary-search', detail: 'binary search template', type: 'text', boost: 5 }
  ),
  snippetCompletion(
    'let ${left} = 0, ${right} = 0, ${result} = 0\nwhile (${right} < ${arr}.length) {\n\t${}\n\t${right}++\n}',
    { label: 'sliding-window', detail: 'sliding window template', type: 'text' }
  ),
]

// ─── Python snippets ─────────────────────────────────────────────────────────

const PY_SNIPPETS = [
  // print
  snippetCompletion('print(${value})', { label: 'print', detail: 'print to console', type: 'function', boost: 10 }),
  snippetCompletion('print(f"${message}")', { label: 'printf', detail: 'print f-string', type: 'function', boost: 9 }),

  // functions
  snippetCompletion(
    'def ${name}(${params}):\n\t${pass}',
    { label: 'def', detail: 'function definition', type: 'keyword', boost: 9 }
  ),
  snippetCompletion(
    'lambda ${params}: ${}',
    { label: 'lambda', detail: 'lambda function', type: 'keyword' }
  ),

  // loops
  snippetCompletion(
    'for ${item} in ${iterable}:\n\t${}',
    { label: 'for', detail: 'for loop', type: 'keyword', boost: 9 }
  ),
  snippetCompletion(
    'for ${i} in range(${n}):\n\t${}',
    { label: 'forrange', detail: 'for loop with range', type: 'keyword', boost: 8 }
  ),
  snippetCompletion(
    'for ${i}, ${item} in enumerate(${iterable}):\n\t${}',
    { label: 'enumerate', detail: 'for loop with index', type: 'keyword', boost: 8 }
  ),
  snippetCompletion(
    'while ${condition}:\n\t${}',
    { label: 'while', detail: 'while loop', type: 'keyword' }
  ),

  // conditionals
  snippetCompletion(
    'if ${condition}:\n\t${pass}',
    { label: 'if', detail: 'if statement', type: 'keyword', boost: 9 }
  ),
  snippetCompletion(
    'if ${condition}:\n\t${}\nelse:\n\t${}',
    { label: 'ifelse', detail: 'if...else', type: 'keyword', boost: 8 }
  ),

  // class
  snippetCompletion(
    'class ${Name}:\n\tdef __init__(self, ${params}):\n\t\t${}',
    { label: 'class', detail: 'class definition', type: 'keyword' }
  ),

  // built-ins
  snippetCompletion('range(${n})', { label: 'range', detail: 'range(n)', type: 'function', boost: 7 }),
  snippetCompletion('range(${start}, ${end})', { label: 'range2', detail: 'range(start, end)', type: 'function' }),
  snippetCompletion('range(${start}, ${end}, ${step})', { label: 'range3', detail: 'range(start, end, step)', type: 'function' }),
  snippetCompletion('len(${obj})', { label: 'len', detail: 'length of sequence', type: 'function', boost: 7 }),
  snippetCompletion('sorted(${iterable})', { label: 'sorted', detail: 'sorted copy', type: 'function', boost: 6 }),
  snippetCompletion('sorted(${iterable}, key=lambda ${x}: ${x}, reverse=${True})', { label: 'sorted-key', detail: 'sorted with key', type: 'function' }),
  snippetCompletion('enumerate(${iterable})', { label: 'enumerate', detail: 'index + value pairs', type: 'function', boost: 7 }),
  snippetCompletion('zip(${a}, ${b})', { label: 'zip', detail: 'zip iterables', type: 'function', boost: 6 }),
  snippetCompletion('map(${func}, ${iterable})', { label: 'map', detail: 'map function', type: 'function' }),
  snippetCompletion('filter(${func}, ${iterable})', { label: 'filter', detail: 'filter function', type: 'function' }),
  snippetCompletion('sum(${iterable})', { label: 'sum', detail: 'sum of iterable', type: 'function', boost: 6 }),
  snippetCompletion('min(${a}, ${b})', { label: 'min', detail: 'minimum value', type: 'function', boost: 6 }),
  snippetCompletion('max(${a}, ${b})', { label: 'max', detail: 'maximum value', type: 'function', boost: 6 }),
  snippetCompletion('abs(${n})', { label: 'abs', detail: 'absolute value', type: 'function' }),
  snippetCompletion('int(${val})', { label: 'int', detail: 'convert to int', type: 'function' }),
  snippetCompletion('str(${val})', { label: 'str', detail: 'convert to string', type: 'function' }),
  snippetCompletion('list(${iterable})', { label: 'list', detail: 'convert to list', type: 'function' }),

  // comprehensions
  snippetCompletion('[${expr} for ${x} in ${iterable}]', { label: 'listcomp', detail: 'list comprehension', type: 'text', boost: 6 }),
  snippetCompletion('[${expr} for ${x} in ${iterable} if ${cond}]', { label: 'listcompif', detail: 'list comprehension with filter', type: 'text' }),
  snippetCompletion('{${k}: ${v} for ${k}, ${v} in ${iterable}}', { label: 'dictcomp', detail: 'dict comprehension', type: 'text' }),
  snippetCompletion('{${expr} for ${x} in ${iterable}}', { label: 'setcomp', detail: 'set comprehension', type: 'text' }),

  // data structures
  snippetCompletion('${d} = {}', { label: 'dict', detail: 'empty dict', type: 'text', boost: 5 }),
  snippetCompletion('${s} = set()', { label: 'set', detail: 'empty set', type: 'text', boost: 5 }),
  snippetCompletion('${a} = []', { label: 'list', detail: 'empty list', type: 'text', boost: 5 }),

  // try/except
  snippetCompletion(
    'try:\n\t${}\nexcept ${Exception} as ${e}:\n\tprint(${e})',
    { label: 'tryexcept', detail: 'try...except', type: 'keyword' }
  ),

  // LeetCode patterns
  snippetCompletion(
    'from collections import defaultdict\n${count} = defaultdict(int)\nfor ${x} in ${iterable}:\n\t${count}[${x}] += 1',
    { label: 'defaultdict', detail: 'frequency counter with defaultdict', type: 'text', boost: 5 }
  ),
  snippetCompletion(
    'import heapq\n${heap} = []\nheapq.heappush(${heap}, ${val})\n${min_val} = heapq.heappop(${heap})',
    { label: 'heapq', detail: 'min heap with heapq', type: 'text' }
  ),
  snippetCompletion(
    '${left}, ${right} = 0, len(${arr}) - 1\nwhile ${left} <= ${right}:\n\t${mid} = (${left} + ${right}) // 2\n\tif ${arr}[${mid}] == ${target}:\n\t\treturn ${mid}\n\telif ${arr}[${mid}] < ${target}:\n\t\t${left} = ${mid} + 1\n\telse:\n\t\t${right} = ${mid} - 1\nreturn -1',
    { label: 'binary-search', detail: 'binary search template', type: 'text', boost: 5 }
  ),
  snippetCompletion(
    '${left} = ${right} = 0\nwhile ${right} < len(${arr}):\n\t${}\n\t${right} += 1',
    { label: 'sliding-window', detail: 'sliding window template', type: 'text' }
  ),
]

// ─── CodeMirror extension builders ───────────────────────────────────────────

function buildSource(snippets) {
  const fromList = completeFromList(snippets)
  return (context) => {
    const word = context.matchBefore(/[\w.]+/)
    if (!word && !context.explicit) return null
    return fromList(context)
  }
}

export function jsCompletions() {
  return autocompletion({
    override: [buildSource(JS_SNIPPETS)],
    activateOnTyping: true,
    defaultKeymap: true,
  })
}

export function pyCompletions() {
  return autocompletion({
    override: [buildSource(PY_SNIPPETS)],
    activateOnTyping: true,
    defaultKeymap: true,
  })
}
