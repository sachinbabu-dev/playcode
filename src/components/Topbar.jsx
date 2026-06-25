import './Topbar.css'

export default function Topbar({ language, setLanguage, isRunning, onRun, sidebarOpen, setSidebarOpen, lastRunTime }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="logo">
          <span className="logo-icon">⌥</span>
          <span className="logo-text">Play<span className="logo-accent">code</span></span>
        </div>
        <div className="lang-switch">
          <button
            className={`lang-btn ${language === 'javascript' ? 'active' : ''}`}
            onClick={() => setLanguage('javascript')}
          >
            <span className="lang-dot js-dot" />
            JavaScript
          </button>
          <button
            className={`lang-btn ${language === 'python' ? 'active' : ''}`}
            onClick={() => setLanguage('python')}
          >
            <span className="lang-dot py-dot" />
            Python
          </button>
        </div>
      </div>

      <div className="topbar-center">
        <div className="status-bar">
          <span className={`live-dot ${isRunning ? 'running' : 'idle'}`} />
          <span className="status-text">
            {isRunning ? 'Running…' : lastRunTime ? `Ran in ${lastRunTime}ms` : 'Live preview'}
          </span>
        </div>
      </div>

      <div className="topbar-right">
        <button className="run-btn" onClick={onRun} disabled={isRunning}>
          <span className="run-icon">{isRunning ? '⟳' : '▶'}</span>
          {isRunning ? 'Running' : 'Run'}
        </button>
        <button
          className={`sidebar-toggle ${sidebarOpen ? 'active' : ''}`}
          onClick={() => setSidebarOpen(v => !v)}
          title="Toggle complexity sidebar"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="2" width="6" height="2" rx="1" fill="currentColor" opacity="0.6"/>
            <rect x="1" y="7" width="9" height="2" rx="1" fill="currentColor" opacity="0.8"/>
            <rect x="1" y="12" width="5" height="2" rx="1" fill="currentColor" opacity="0.6"/>
            <path d="M13 4 L15 7 L13 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          </svg>
          Complexity
        </button>
      </div>
    </header>
  )
}
