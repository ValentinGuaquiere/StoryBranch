import { useRef, useState } from 'react'
import type { StoryTree } from '../types'
import './Toolbar.css'

interface Props {
  trees: StoryTree[]
  activeTreeId: string
  onSelectTree: (id: string) => void
  onNewTree: () => void
  onRenameTree: (id: string, name: string) => void
  onDeleteTree: (id: string) => void
  onAddNode: () => void
  onClearAll: () => void
}

export default function Toolbar({
  trees,
  activeTreeId,
  onSelectTree,
  onNewTree,
  onRenameTree,
  onDeleteTree,
  onAddNode,
  onClearAll,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const startRename = (tree: StoryTree) => {
    setEditingId(tree.id)
    setEditValue(tree.name)
    setTimeout(() => inputRef.current?.select(), 0)
  }

  const commitRename = () => {
    if (editingId && editValue.trim()) {
      onRenameTree(editingId, editValue.trim())
    }
    setEditingId(null)
  }

  return (
    <div className="toolbar">
      <div className="toolbar__brand">
        <span className="toolbar__logo">◈</span>
        <span className="toolbar__name">StoryBranch</span>
      </div>

      <div className="toolbar__divider" />

      <div className="toolbar__section-label">Histoires</div>

      <div className="toolbar__tree-list">
        {trees.map(tree => (
          <div
            key={tree.id}
            className={`toolbar__tree-item ${tree.id === activeTreeId ? 'active' : ''}`}
            onClick={() => onSelectTree(tree.id)}
          >
            {editingId === tree.id ? (
              <input
                ref={inputRef}
                className="toolbar__tree-input"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                onBlur={commitRename}
                onKeyDown={e => {
                  if (e.key === 'Enter') commitRename()
                  if (e.key === 'Escape') setEditingId(null)
                }}
                onClick={e => e.stopPropagation()}
                autoFocus
              />
            ) : (
              <>
                <span className="toolbar__tree-dot" />
                <span className="toolbar__tree-name" onDoubleClick={() => startRename(tree)}>
                  {tree.name}
                </span>
                {trees.length > 1 && (
                  <button
                    className="toolbar__tree-delete"
                    title="Supprimer cette histoire"
                    onClick={e => { e.stopPropagation(); onDeleteTree(tree.id) }}
                  >
                    ✕
                  </button>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      <button className="toolbar__new-tree-btn" onClick={onNewTree}>
        + Nouvelle histoire
      </button>

      <div className="toolbar__divider" />

      <button className="toolbar__add-btn" onClick={onAddNode}>
        + Ajouter une scène
      </button>

      <button className="toolbar__clear-btn" onClick={onClearAll}>
        Tout effacer
      </button>
    </div>
  )
}
