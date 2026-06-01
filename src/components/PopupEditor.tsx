import { useEffect, useRef, useState } from 'react'
import './PopupEditor.css'

interface Props {
  title: string
  placeholder: string
  multiline?: boolean
  onlyDigits?: boolean
  onConfirm: (value: string) => void
  onCancel: () => void
}

export default function PopupEditor({ title, placeholder, multiline, onlyDigits, onConfirm, onCancel }: Props) {
  const [value, setValue] = useState('')
  const ref = useRef<HTMLTextAreaElement & HTMLInputElement>(null)

  useEffect(() => {
    ref.current?.focus()
  }, [])

  const handleConfirm = () => onConfirm(value)

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline) { e.preventDefault(); handleConfirm() }
    if (e.key === 'Escape') onCancel()
  }

  return (
    <div className="popup-overlay" onMouseDown={e => { if (e.target === e.currentTarget) onCancel() }}>
      <div className="popup">
        <p className="popup__title">{title}</p>

        {multiline ? (
          <textarea
            ref={ref as React.RefObject<HTMLTextAreaElement>}
            className="popup__textarea"
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder={placeholder}
            onKeyDown={handleKeyDown}
            rows={5}
          />
        ) : (
          <input
            ref={ref as React.RefObject<HTMLInputElement>}
            className="popup__input"
            value={value}
            onChange={e => setValue(onlyDigits ? e.target.value.replace(/\D/g, '') : e.target.value)}
            placeholder={placeholder}
            onKeyDown={handleKeyDown}
            inputMode={onlyDigits ? 'numeric' : undefined}
          />
        )}

        <div className="popup__actions">
          <button className="popup__cancel" onClick={onCancel}>Annuler</button>
          <button className="popup__confirm" onClick={handleConfirm}>Créer</button>
        </div>
      </div>
    </div>
  )
}
