import { useState, useRef, useEffect } from 'react'
import { useProblemsStore } from '../store/useProblemsStore'
import './ProblemTabs.css'

function Tab({ problem, isActive, isOnly, onSelect, onDelete, onRename }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(problem.title)
  const inputRef = useRef(null)

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editing])

  const commitRename = () => {
    const trimmed = draft.trim()
    if (trimmed) onRename(problem.id, trimmed)
    else setDraft(problem.title)
    setEditing(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') commitRename()
    if (e.key === 'Escape') { setDraft(problem.title); setEditing(false) }
  }

  return (
    <div
      className={`tab ${isActive ? 'active' : ''}`}
      onClick={() => onSelect(problem.id)}
      onDoubleClick={() => { setDraft(problem.title); setEditing(true) }}
      title={editing ? '' : 'Double-click to rename'}
    >
      <span className={`tab-dot ${problem.language === 'javascript' ? 'js' : 'py'}`} />

      {editing ? (
        <input
          ref={inputRef}
          className="tab-rename-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitRename}
          onKeyDown={handleKeyDown}
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <span className="tab-title">{problem.title}</span>
      )}

      <button
        className="tab-close"
        disabled={isOnly}
        onClick={(e) => { e.stopPropagation(); onDelete(problem.id) }}
        title="Close tab"
      >
        ×
      </button>
    </div>
  )
}

export default function ProblemTabs() {
  const { problems, activeId, setActiveId, createProblem, deleteProblem, renameProblem } = useProblemsStore()

  return (
    <div className="tabs-bar">
      <div className="tabs-scroll">
        {problems.map((p) => (
          <Tab
            key={p.id}
            problem={p}
            isActive={p.id === activeId}
            isOnly={problems.length === 1}
            onSelect={setActiveId}
            onDelete={deleteProblem}
            onRename={renameProblem}
          />
        ))}
      </div>
      <button className="tab-new" onClick={createProblem} title="New problem">
        +
      </button>
    </div>
  )
}
