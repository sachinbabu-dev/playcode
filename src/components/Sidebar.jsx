import './Sidebar.css'

const COMPLEXITY_COLORS = {
  'O(1)': { color: '#06d6a0', label: 'Constant', score: 1 },
  'O(log n)': { color: '#4cc9f0', label: 'Logarithmic', score: 2 },
  'O(n)': { color: '#a89cf7', label: 'Linear', score: 3 },
  'O(n log n)': { color: '#f7c59f', label: 'Linearithmic', score: 4 },
  'O(n²)': { color: '#f77f00', label: 'Quadratic', score: 5 },
  'O(n³)': { color: '#e63946', label: 'Cubic', score: 6 },
  'O(2ⁿ)': { color: '#e63946', label: 'Exponential', score: 7 },
  'O(n!)': { color: '#e63946', label: 'Factorial', score: 8 },
  'Unknown': { color: '#55556a', label: 'Analyzing…', score: 0 },
}

const COMPLEXITY_ORDER = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)']

function ComplexityMeter({ value }) {
  const info = COMPLEXITY_COLORS[value] || COMPLEXITY_COLORS['Unknown']
  const maxScore = 8
  const percent = info.score > 0 ? (info.score / maxScore) * 100 : 0

  return (
    <div className="complexity-meter">
      <div className="complexity-value" style={{ color: info.color }}>
        {value || '—'}
      </div>
      <div className="complexity-label">{info.label}</div>
      {info.score > 0 && (
        <div className="meter-track">
          <div
            className="meter-fill"
            style={{
              width: `${percent}%`,
              background: `linear-gradient(90deg, ${info.color}44, ${info.color})`,
              boxShadow: `0 0 8px ${info.color}66`,
            }}
          />
        </div>
      )}
    </div>
  )
}

function ComplexityScale({ active }) {
  return (
    <div className="complexity-scale">
      {COMPLEXITY_ORDER.map(c => {
        const info = COMPLEXITY_COLORS[c]
        const isActive = c === active
        return (
          <div key={c} className={`scale-item ${isActive ? 'active' : ''}`}>
            <span className="scale-dot" style={{ background: isActive ? info.color : 'var(--border)' }} />
            <span className="scale-label" style={{ color: isActive ? info.color : 'var(--text-muted)' }}>
              {c}
            </span>
            {isActive && <span className="scale-arrow">◀</span>}
          </div>
        )
      })}
    </div>
  )
}

export default function Sidebar({ complexity, language }) {
  const { time, space, notes } = complexity

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-title">
          <span className="sidebar-icon">∑</span>
          Complexity Analysis
        </div>
        <span className="sidebar-lang">{language === 'javascript' ? 'JS' : 'PY'}</span>
      </div>

      <div className="sidebar-body">
        {/* Time Complexity */}
        <div className="complexity-card time-card">
          <div className="card-header">
            <span className="card-icon">⏱</span>
            <span className="card-label">Time Complexity</span>
          </div>
          <ComplexityMeter value={time} />
        </div>

        {/* Space Complexity */}
        <div className="complexity-card space-card">
          <div className="card-header">
            <span className="card-icon">◫</span>
            <span className="card-label">Space Complexity</span>
          </div>
          <ComplexityMeter value={space} />
        </div>

        {/* Big-O Scale */}
        <div className="complexity-card scale-card">
          <div className="card-header">
            <span className="card-icon">📊</span>
            <span className="card-label">Big-O Scale</span>
          </div>
          <ComplexityScale active={time} />
        </div>

        {/* Analysis notes */}
        {notes && notes.length > 0 && (
          <div className="complexity-card notes-card">
            <div className="card-header">
              <span className="card-icon">💡</span>
              <span className="card-label">Hints</span>
            </div>
            <div className="notes-list">
              {notes.map((note, i) => (
                <div key={i} className="note-item" style={{ animationDelay: `${i * 60}ms` }}>
                  <span className="note-bullet">›</span>
                  <span>{note}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="tips-section">
          <div className="tip-row">
            <kbd>Ctrl</kbd><kbd>Enter</kbd>
            <span>Run code</span>
          </div>
          <div className="tip-row">
            <span className="tip-info">Auto-runs 0.9s after you stop typing</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
