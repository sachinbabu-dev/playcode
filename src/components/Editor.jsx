import { useMemo } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView, keymap } from '@codemirror/view'
import { jsCompletions, pyCompletions } from '../utils/completions'
import { formatPython } from '../utils/python-formatter'
import './Editor.css'

async function formatDocument(view, language) {
  const code = view.state.doc.toString()
  try {
    let formatted
    if (language === 'javascript') {
      const [{ format }, prettierBabel, prettierEstree] = await Promise.all([
        import('prettier/standalone'),
        import('prettier/plugins/babel'),
        import('prettier/plugins/estree'),
      ])
      formatted = await format(code, {
        parser: 'babel',
        plugins: [prettierBabel.default, prettierEstree.default],
        semi: false,
        singleQuote: true,
        tabWidth: 2,
      })
    } else {
      formatted = formatPython(code)
    }
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: formatted } })
  } catch (e) {
    console.error('Format failed:', e)
  }
  return true
}

const customTheme = EditorView.theme({
  '&': {
    backgroundColor: '#0d0d14 !important',
    height: '100%',
  },
  '.cm-content': {
    padding: '16px 0',
    caretColor: '#7c6af7',
  },
  '.cm-gutters': {
    backgroundColor: '#0d0d14 !important',
    borderRight: '1px solid #1e1e28 !important',
    minWidth: '48px',
  },
  '.cm-scroller': {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '13.5px',
    lineHeight: '1.7',
  },
})

export default function Editor({ language, value, onChange }) {
  const extensions = useMemo(() => [
    language === 'javascript' ? javascript({ jsx: false }) : python(),
    language === 'javascript' ? jsCompletions() : pyCompletions(),
    customTheme,
    keymap.of([{ key: 'Ctrl-Shift-x', run: (view) => formatDocument(view, language) }]),
  ], [language])

  return (
    <div className="editor-wrapper">
      <div className="editor-header">
        <span className="editor-filename">
          {language === 'javascript' ? '📄 solution.js' : '🐍 solution.py'}
        </span>
        <div className="editor-dots">
          <span className="dot red" />
          <span className="dot yellow" />
          <span className="dot green" />
        </div>
      </div>
      <div className="editor-body">
        <CodeMirror
          value={value}
          height="100%"
          theme={oneDark}
          extensions={extensions}
          onChange={onChange}
          basicSetup={{
            lineNumbers: true,
            foldGutter: false,
            dropCursor: true,
            allowMultipleSelections: false,
            indentOnInput: true,
            syntaxHighlighting: true,
            bracketMatching: true,
            closeBrackets: true,
            autocompletion: false,
            crosshairCursor: false,
            highlightActiveLine: true,
            highlightSelectionMatches: true,
            closeBracketsKeymap: true,
            searchKeymap: false,
            completionKeymap: true,
          }}
        />
      </div>
    </div>
  )
}
