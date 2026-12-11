import { useEffect } from 'react'

export default function Toast({ toast, onDone }) {
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(onDone, 6000)
    return () => clearTimeout(t)
  }, [toast, onDone])
  return (
    <div className={`toast${toast ? ' on' : ''}`} role="status">
      <span>{toast?.msg}</span>
      {toast?.undo && (
        <button
          onClick={() => {
            toast.undo()
            onDone()
          }}
        >
          Hoàn tác
        </button>
      )}
    </div>
  )
}
