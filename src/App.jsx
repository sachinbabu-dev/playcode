import { useState, useCallback, useRef, useEffect } from 'react'
import Editor from './components/Editor'
import OutputPanel from './components/OutputPanel'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import ProblemTabs from './components/ProblemTabs'
import { useProblemsStore } from './store/useProblemsStore'
import { analyzeComplexity } from './utils/complexity'
import { runJavaScript, runPython } from './utils/runner'
import './App.css'

export default function App() {
  const { problems, activeId, updateProblem } = useProblemsStore()
  const activeProblem = problems.find((p) => p.id === activeId) || problems[0]

  const [output, setOutput] = useState([])
  const [consoleLog, setConsoleLog] = useState([])
  const [isRunning, setIsRunning] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [lastRunTime, setLastRunTime] = useState(null)

  const debounceRef = useRef(null)
  const complexityDebounceRef = useRef(null)
  const prevActiveIdRef = useRef(activeId)

  const language = activeProblem?.language || 'javascript'
  const code = language === 'javascript' ? activeProblem?.jsCode : activeProblem?.pyCode
  const complexity = activeProblem?.complexity || { time: null, space: null, notes: [] }

  const executeCode = useCallback(async (src, lang) => {
    setIsRunning(true)
    setOutput([])
    setConsoleLog([])
    const start = performance.now()
    try {
      const result = lang === 'javascript'
        ? await runJavaScript(src)
        : await runPython(src)
      const elapsed = (performance.now() - start).toFixed(1)
      setLastRunTime(elapsed)
      setOutput(result.output || [])
      setConsoleLog(result.logs || [])
    } catch (err) {
      setOutput([{ type: 'error', text: err.message }])
    } finally {
      setIsRunning(false)
    }
  }, [])

  // Re-run when switching tabs
  useEffect(() => {
    if (!activeProblem) return
    if (prevActiveIdRef.current !== activeId) {
      prevActiveIdRef.current = activeId
      setOutput([])
      setConsoleLog([])
      setLastRunTime(null)
    }
    const src = activeProblem.language === 'javascript' ? activeProblem.jsCode : activeProblem.pyCode
    executeCode(src, activeProblem.language)
    updateProblem(activeId, {
      complexity: analyzeComplexity(src, activeProblem.language),
    })
  }, [activeId])

  const handleLanguageChange = useCallback((lang) => {
    updateProblem(activeId, { language: lang })
    const src = lang === 'javascript' ? activeProblem.jsCode : activeProblem.pyCode
    executeCode(src, lang)
    updateProblem(activeId, {
      complexity: analyzeComplexity(src, lang),
    })
  }, [activeId, activeProblem, executeCode, updateProblem])

  const handleCodeChange = useCallback((val) => {
    const patch = language === 'javascript' ? { jsCode: val } : { pyCode: val }
    updateProblem(activeId, patch)

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      executeCode(val, language)
    }, 900)

    if (complexityDebounceRef.current) clearTimeout(complexityDebounceRef.current)
    complexityDebounceRef.current = setTimeout(() => {
      updateProblem(activeId, { complexity: analyzeComplexity(val, language) })
    }, 400)
  }, [activeId, language, executeCode, updateProblem])

  if (!activeProblem) return null

  return (
    <div className="app-shell">
      <Topbar
        language={language}
        setLanguage={handleLanguageChange}
        isRunning={isRunning}
        onRun={() => executeCode(code, language)}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        lastRunTime={lastRunTime}
      />
      <ProblemTabs />
      <div className="app-body">
        <div className="editor-output-area">
          <div className="editor-pane">
            <Editor
              key={activeId + language}
              language={language}
              value={code}
              onChange={handleCodeChange}
            />
          </div>
          <div className="divider-v" />
          <OutputPanel
            output={output}
            consoleLog={consoleLog}
            isRunning={isRunning}
            language={language}
          />
        </div>
        {sidebarOpen && (
          <Sidebar complexity={complexity} language={language} />
        )}
      </div>
    </div>
  )
}
