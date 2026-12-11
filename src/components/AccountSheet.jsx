import { useState } from 'react'
import { updateDisplayName, supabase, errText } from '../lib/api.js'

export default function AccountSheet({ user, profile, onClose, onSaved, onAdmin }) {
  const [name, setName] = useState(profile.display_name || '')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const save = async () => {
    if (!name.trim()) return setMsg('Tên không được để trống.')
    setBusy(true)
    try {
      await updateDisplayName(user.id, name)
      onSaved(name.trim())
      setMsg('Đã lưu tên.')
    } catch (e) {
      setMsg(errText(e))
    }
    setBusy(false)
  }

  return (
    <>
      <div className="edh">
        <button className="x" onClick={onClose} aria-label="Đóng">×</button>
        <h3 id="acc-title">Tài khoản</h3>
      </div>
      <div className="acc-b">
        <p className="mail">{user.email}</p>
        <label className="lab">Tên hiển thị (hiện trên bảng xếp hạng)
          <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
        </label>
        {msg && <p className="ok">{msg}</p>}
        <button className="btn pri" disabled={busy} onClick={save}>Lưu tên</button>
        {profile.role === 'admin' && <button className="btn" onClick={onAdmin}>Trang quản trị</button>}
        <button className="btn dan" onClick={() => supabase.auth.signOut()}>Đăng xuất</button>
      </div>
    </>
  )
}
