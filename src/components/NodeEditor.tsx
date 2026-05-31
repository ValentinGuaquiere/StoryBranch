import { useEffect, useRef } from 'react'
import type { StoryNode, StoryNodeData } from '../types'
import './NodeEditor.css'

interface Props {
  node: StoryNode | null
  onUpdate: (id: string, data: Partial<StoryNodeData>) => void
  onDelete: (id: string) => void
  onClose: () => void
}

export default function NodeEditor({ node, onUpdate, onDelete, onClose }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (node) textareaRef.current?.focus()
  }, [node?.id])

  if (!node) return null

  return (
    <aside className="node-editor">
      <header className="node-editor__header">
        <h2 className="node-editor__title">Éditer</h2>
        <button className="node-editor__close" onClick={onClose} aria-label="Fermer">✕</button>
      </header>

      <div className="node-editor__field">
        <label className="node-editor__label" htmlFor="node-label">Texte</label>
        <textarea
          ref={textareaRef}
          id="node-label"
          className="node-editor__textarea"
          value={node.data.label}
          onChange={e => onUpdate(node.id, { label: e.target.value })}
          placeholder="Décrivez le choix…"
          rows={7}
        />
      </div>

      <div className="node-editor__actions">
        <button
          className="node-editor__delete"
          onClick={() => { onDelete(node.id); onClose() }}
        >
          Supprimer ce nœud
        </button>
      </div>
    </aside>
  )
}
