import { useEffect, useRef } from 'react'
import './OutputPanel.css'

function LogLine({ entry, index }) {
  const typeClass = entry.type || 'log'
  return (
    <div
      className={`log-line log-${typeClass}`}
      style={{ animationDelay: `${index * 30}ms` }}
    >
      <span className="log-prefix">
        {typeClass === 'error' ? '✕' : typeClass === 'warn' ? '⚠' : '›'}
      </span>
      <span className="log-text">{entry.text}</span>
    </div>
  )
}

function Skeleton() {
  return (
    <div className="skeleton-lines">
      {[80, 60, 90, 50].map((w, i) => (
        <div key={i} className="skeleton-line" style={{ width: `${w}%`, animationDelay: `${i * 120}ms` }} />
      ))}
    </div>
  )
}

export default function OutputPanel({ output, consoleLog, isRunning, language }) {
  const outputRef = useRef(null)
  const consoleRef = useRef(null)

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight
  }, [output])

  useEffect(() => {
    if (consoleRef.current) consoleRef.current.scrollTop = consoleRef.current.scrollHeight
  }, [consoleLog])

  const hasOutput = output.length > 0
  const hasErrors = output.some(o => o.type === 'error')

  return (
    <div className="output-panel">
      {/* Top half — result */}
      <div className="output-section result-section">
        <div className="panel-header">
          <div className="panel-title">
            <span className={`panel-indicator ${hasErrors ? 'error' : hasOutput ? 'success' : 'idle'}`} />
            Output
          </div>
          <span className="panel-lang-badge">{language === 'javascript' ? 'JS' : 'PY'}</span>
        </div>
        <div className="panel-body" ref={outputRef}>
          {isRunning && !hasOutput ? (
            <Skeleton />
          ) : hasOutput ? (
            output.map((entry, i) => <LogLine key={i} entry={entry} index={i} />)
          ) : (
            <div className="empty-state">
              <div className="empty-icon">⚡</div>
              <p>Output will appear here as you type</p>
            </div>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="panel-divider-h" />

      {/* Bottom half — console */}
      <div className="output-section console-section">
        <div className="panel-header">
          <div className="panel-title">
            <span className="panel-indicator console-indicator" />
            Console
          </div>
          <span className="console-count">
            {consoleLog.length > 0 ? `${consoleLog.length} log${consoleLog.length !== 1 ? 's' : ''}` : ''}
          </span>
        </div>
        <div className="panel-body console-body" ref={consoleRef}>
          {isRunning && consoleLog.length === 0 ? (
            <div className="running-indicator">
              <span className="spinner" />
              <span>Executing…</span>
            </div>
          ) : consoleLog.length > 0 ? (
            consoleLog.map((entry, i) => <LogLine key={i} entry={entry} index={i} />)
          ) : (
            <div className="empty-state small">
              <p>console.log() output here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
