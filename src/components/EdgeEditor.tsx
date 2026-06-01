import { useEffect, useRef } from 'react'
import type { StoryEdge } from '../types'
import './NodeEditor.css'

interface Props {
  edge: StoryEdge | null
  onUpdate: (id: string, choiceText: string) => void
  onDelete: (id: string) => void
  onClose: () => void
}

export default function EdgeEditor({ edge, onUpdate, onDelete, onClose }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (edge) inputRef.current?.focus()
  }, [edge?.id])

  if (!edge) return null

  return (
    <aside className="node-editor">
      <header className="node-editor__header">
        <h2 className="node-editor__title">Proportion</h2>
        <button className="node-editor__close" onClick={onClose} aria-label="Fermer">✕</button>
      </header>

      <div className="node-editor__field">
        <label className="node-editor__label" htmlFor="edge-proportion">% de joueurs estimé</label>
        <input
          ref={inputRef}
          id="edge-proportion"
          className="node-editor__input"
          value={(edge.data?.choiceText ?? '').replace('%', '')}
          onChange={e => {
            const digits = e.target.value.replace(/\D/g, '')
            onUpdate(edge.id, digits ? `${digits}%` : '')
          }}
          placeholder="ex: 70"
          inputMode="numeric"
          onKeyDown={e => { if (e.key === 'Enter') onClose() }}
        />
      </div>

      <div className="node-editor__actions">
        <button
          className="node-editor__delete"
          onClick={() => { onDelete(edge.id); onClose() }}
        >
          Supprimer cette flèche
        </button>
      </div>
    </aside>
  )
}
