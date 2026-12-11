import { useCallback, useEffect, useState } from 'react'
import { leaderboard, errText } from '../lib/api.js'
import { addMonth, mLabel, daysInMonth, today } from '../lib/date.js'

export default function LeaderboardPage({ userId, version }) {
  const [month, setMonth] = useState(today().slice(0, 7))
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    setErr('')
    try {
      setRows(await leaderboard(month, today()))
    } catch (e) {
      setErr(errText(e))
    }
  }, [month])

  // version thay đổi mỗi khi người dùng lưu / xoá buổi tập, để bảng tự cập nhật
  useEffect(() => {
    load()
  }, [load, version])

  const dim = daysInMonth(month)
  const list = rows || []
  return (
    <section className="view">
      <h2>Bảng xếp hạng</h2>
      <div className="calh">
        <button className="ib" onClick={() => { setRows(null); setMonth(addMonth(month, -1)) }} aria-label="Tháng trước">‹</button>
        <h3 style={{ fontSize: 24 }}>{mLabel(month)}</h3>
        <button className="ib" onClick={() => { setRows(null); setMonth(addMonth(month, 1)) }} aria-label="Tháng sau">›</button>
      </div>
      <p className="sub">Xếp theo số ngày có tập trong tháng. Bằng nhau thì xét chuỗi ngày liên tiếp hiện tại.</p>
      {err ? (
        <div className="err-box"><p className="err">{err}</p><button className="btn" onClick={load}>Thử lại</button></div>
      ) : rows === null ? (
        <p className="sub">Đang tải…</p>
      ) : (
        <ol id="lb">
          {list.map((r) => {
            const rank = 1 + list.filter((x) => x.days > r.days || (x.days === r.days && x.streak > r.streak)).length
            const mine = r.user_id === userId
            return (
              <li key={r.user_id} className={`card lr${mine ? ' me' : ''}`}>
                <div className="rk">{rank}</div>
                <div className="nmx">{r.display_name || 'Thành viên'}{mine && <span className="you">Tôi</span>}</div>
                <div className="lv">{r.days}<small> / {dim} ngày</small></div>
                <div className="lbar"><i style={{ width: `${((r.days / dim) * 100).toFixed(1)}%` }} /></div>
                <div className="lsub">Chuỗi hiện tại: {r.streak} ngày</div>
              </li>
            )
          })}
        </ol>
      )}
      {rows && rows.length < 2 && (
        <p className="note" style={{ marginTop: 12 }}>Chưa có ai khác trên bảng. Gửi link app cho bạn bè để cùng đăng ký và thi đua.</p>
      )}
    </section>
  )
}
