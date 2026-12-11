import { useCallback, useEffect, useState } from 'react'
import { adminUsers, adminUpdateUser, adminDeleteUser, errText } from '../lib/api.js'
import { today, dShort } from '../lib/date.js'

const when = (ts) => (ts ? new Date(ts).toLocaleDateString('vi-VN') : 'chưa từng')

export default function AdminPage({ userId, onToast }) {
  const [users, setUsers] = useState(null)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')
  const [confirmDel, setConfirmDel] = useState(null)
  const [busy, setBusy] = useState(null)

  const load = useCallback(async () => {
    setErr('')
    try {
      setUsers(await adminUsers(today()))
    } catch (e) {
      setErr(errText(e))
    }
  }, [])
  useEffect(() => { load() }, [load])

  const act = async (u, fn, msg) => {
    setBusy(u.id)
    try {
      await fn()
      onToast(msg)
      await load()
    } catch (e) {
      onToast(errText(e))
    }
    setBusy(null)
    setConfirmDel(null)
  }

  const list = (users || []).filter((u) => {
    const s = q.trim().toLowerCase()
    return !s || (u.display_name || '').toLowerCase().includes(s) || (u.email || '').toLowerCase().includes(s)
  })
  const active = (users || []).filter((u) => u.days_this_month > 0).length
  const total = (users || []).reduce((a, u) => a + u.sessions, 0)

  return (
    <section className="view">
      <h2>Quản trị</h2>
      {err ? (
        <div className="err-box"><p className="err">{err}</p><button className="btn" onClick={load}>Thử lại</button></div>
      ) : users === null ? (
        <p className="sub">Đang tải…</p>
      ) : (
        <>
          <div className="adm-k">
            <div><b>{users.length}</b><span>người dùng</span></div>
            <div><b>{active}</b><span>có tập tháng này</span></div>
            <div><b>{total}</b><span>buổi tập đã ghi</span></div>
          </div>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên hoặc email…" aria-label="Tìm người dùng" style={{ marginBottom: 12 }} />
          {list.map((u) => {
            const me = u.id === userId
            return (
              <div key={u.id} className="card urow">
                <h4>
                  {u.display_name || 'Thành viên'}
                  {u.role === 'admin' && <span className="badge">Admin</span>}
                  {u.banned && <span className="badge off">Đã khoá</span>}
                  {me && <span className="you">Tôi</span>}
                </h4>
                <p className="meta">{u.email}</p>
                <p className="meta">
                  {u.sessions} buổi · {u.days_this_month} ngày tập tháng này · buổi gần nhất: {u.last_session ? dShort(u.last_session) : 'chưa có'} ·
                  đăng nhập lần cuối: {when(u.last_sign_in_at)} · tham gia {when(u.created_at)}
                </p>
                {!me && (
                  <div className="uacts">
                    <button className="btn" disabled={busy === u.id}
                      onClick={() => act(u, () => adminUpdateUser(u.id, u.role === 'admin' ? 'member' : 'admin', u.banned, u.display_name), u.role === 'admin' ? 'Đã bỏ quyền admin' : 'Đã cấp quyền admin')}>
                      {u.role === 'admin' ? 'Bỏ quyền admin' : 'Cấp quyền admin'}
                    </button>
                    <button className="btn" disabled={busy === u.id}
                      onClick={() => act(u, () => adminUpdateUser(u.id, u.role, !u.banned, u.display_name), u.banned ? 'Đã mở khoá tài khoản' : 'Đã khoá tài khoản')}>
                      {u.banned ? 'Mở khoá' : 'Khoá tài khoản'}
                    </button>
                    {confirmDel === u.id ? (
                      <>
                        <button className="btn dan" disabled={busy === u.id} onClick={() => act(u, () => adminDeleteUser(u.id), 'Đã xoá tài khoản')}>Xoá vĩnh viễn</button>
                        <button className="btn" onClick={() => setConfirmDel(null)}>Huỷ</button>
                      </>
                    ) : (
                      <button className="btn dan" onClick={() => setConfirmDel(u.id)}>Xoá…</button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
          <p className="note">Khoá tài khoản: người đó không ghi thêm buổi tập được và bị ẩn khỏi bảng xếp hạng. Xoá: mất toàn bộ dữ liệu của người đó, không khôi phục được.</p>
        </>
      )}
    </section>
  )
}
