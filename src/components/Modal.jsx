import { useEffect, useRef } from 'react'

// Hộp thoại toàn màn hình (trên điện thoại trượt từ dưới lên). Dùng thẻ <dialog> của trình duyệt.
export default function Modal({ open, onClose, labelledBy, className = '', children }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    else if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      className={className}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      {open && children}
    </dialog>
  )
}
