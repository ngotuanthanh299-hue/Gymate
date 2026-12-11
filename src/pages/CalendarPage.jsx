import { useEffect, useState } from 'react'
import SessionCard from '../components/SessionCard.jsx'
import { pad, today, addMonth, mLabel, dayTitle } from '../lib/date.js'
import { streaks, trainingDays, sessionKinds } from '../lib/stats.js'

function greeting(name, sessions) {
  const h = new Date().getHours()
  const part = h >= 4 && h < 12 ? 'buổi sáng' : h >= 12 && h < 18 ? 'buổi chiều' : 'buổi tối'
  const days = trainingDays(sessions)
  const st = streaks(days)
  const sub = days.includes(today())
    ? 'Hôm nay bạn đã tập rồi, tuyệt lắm.'
    : st.cur
      ? `Tập hôm nay để giữ chuỗi ${st.cur} ngày nhé.`
      : h >= 4 && h < 12
        ? 'Một buổi tập sáng là khởi đầu tốt cho cả ngày.'
        : h < 18 && h >= 12
          ? 'Còn kịp một buổi tập chiều nay đấy.'
          : 'Nếu chưa tập, một buổi đi bộ nhẹ buổi tối cũng tốt.'
  const first = (name || '').trim().split(/\s+/).pop()
  return { title: `Chào ${part}${first ? ', ' + first : ''}!`, sub }
}

export default function CalendarPage({ sessions, name, sel, setSel, month, setMonth, onOpen, onAdd }) {
  // Cập nhật lời chào khi người dùng quay lại app
  const [, tick] = useState(0)
  useEffect(() => {
    const f = () => !document.hidden && tick((n) => n + 1)
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])

  const hi = greeting(name, sessions)
  const days = trainingDays(sessions)
  const st = streaks(days)
  const t = today()
  const [y, m] = month.split('-').map(Number)
  const off = (new Date(y, m - 1, 1).getDay() + 6) % 7
  const n = new Date(y, m, 0).getDate()
  const by = {}
  for (const s of sessions) (by[s.date] = by[s.date] || []).push(s)
  const dayList = by[sel] || []

  return (
    <section className="view">
      <div className="hello">
        <h2>{hi.title}</h2>
        <p>{hi.sub}</p>
      </div>
      <div className="kpis">
        <div className="kpi hot"><b>{st.cur}</b><span>ngày tập liên tiếp</span></div>
        <div className="kpi"><b>{days.filter((d) => d.startsWith(month)).length}</b><span>ngày tập trong tháng {m}</span></div>
        <div className="kpi"><b>{st.best}</b><span>chuỗi dài nhất</span></div>
      </div>
      <div className="card">
        <div className="calh">
          <button className="ib" onClick={() => setMonth(addMonth(month, -1))} aria-label="Tháng trước">‹</button>
          <h2>{mLabel(month)}</h2>
          <button className="ib" onClick={() => setMonth(addMonth(month, 1))} aria-label="Tháng sau">›</button>
        </div>
        <div className="wd">{['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => <span key={d}>{d}</span>)}</div>
        <div className="grid">
          {Array.from({ length: off }, (_, i) => <span key={'e' + i} />)}
          {Array.from({ length: n }, (_, i) => {
            const d = i + 1
            const ds = `${month}-${pad(d)}`
            const l = by[ds] || []
            const k = { gym: l.some((s) => sessionKinds(s).gym), run: l.some((s) => sessionKinds(s).run) }
            const cls = ['dc', l.length && ds <= t && 'has', ds === t && 'today', ds === sel && 'sel', ds > t && 'fut'].filter(Boolean).join(' ')
            return (
              <button key={ds} className={cls} aria-pressed={ds === sel} aria-label={`Ngày ${d}${l.length ? `, ${l.length} buổi` : ''}`} onClick={() => setSel(ds)}>
                {d}
                <span className="dots">{k.gym && <i />}{k.run && <i className="r" />}</span>
              </button>
            )
          })}
        </div>
        <div className="legend">
          <span><i />Tập tạ</span>
          <span><i className="r" />Chạy / đi bộ</span>
          <span>Ngày tương lai: kế hoạch, chưa tính chuỗi</span>
        </div>
      </div>
      <div className="sech">
        <h3>{dayTitle(sel)}{sel === t ? ' · Hôm nay' : ''}</h3>
        <button className="btn" onClick={() => onAdd(sel)}>+ Thêm buổi</button>
      </div>
      {dayList.length ? (
        dayList.map((s) => <SessionCard key={s.id} s={s} onOpen={onOpen} />)
      ) : (
        <div className="empty">
          {sel > t ? 'Chưa lên kế hoạch cho ngày này.' : 'Ngày này chưa có buổi tập nào.'}
          <br />Bấm “+ Thêm buổi” để ghi lại.
        </div>
      )}
    </section>
  )
}
