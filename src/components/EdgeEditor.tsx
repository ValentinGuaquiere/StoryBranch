import { useEffect, useRef } from 'react'
import type { StoryEdge } from '../types'
import './NodeEditor.css'

interface Props {
  edge: StoryEdge | null
  onUpdate: (id: string, choiceText: string) => void
  onClose: () => void
}

export default function EdgeEditor({ edge, onUpdate, onClose }: Props) {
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
          value={edge.data?.choiceText ?? ''}
          onChange={e => onUpdate(edge.id, e.target.value)}
          placeholder="ex: 70%"
          onKeyDown={e => { if (e.key === 'Enter') onClose() }}
        />
      </div>
    </aside>
  )
}
