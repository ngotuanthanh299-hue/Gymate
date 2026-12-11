import { useState } from 'react'
import { records, fmt, num, e1rm } from '../lib/stats.js'
import { dShort } from '../lib/date.js'

function Spark({ pts }) {
  const k = Object.keys(pts).sort()
  if (k.length < 2) return null
  const v = k.map((x) => pts[x])
  const lo = Math.min(...v), hi = Math.max(...v), rg = hi - lo || 1
  const p = v.map((y, i) => `${((i / (v.length - 1)) * 100).toFixed(1)},${(28 - ((y - lo) / rg) * 24).toFixed(1)}`).join(' ')
  return (
    <svg className="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-label="Xu hướng 1RM">
      <polyline points={p} fill="none" stroke="var(--acc)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}

const PCT = [[100, '1'], [95, '2'], [90, '3–4'], [85, '5–6'], [80, '7–8'], [75, '9–10'], [70, '11–12'], [65, '13–15']]

export default function RecordsPage({ sessions, onInfo }) {
  const [q, setQ] = useState('')
  const [kg, setKg] = useState('80')
  const [reps, setReps] = useState('8')
  const { ex, run } = records(sessions)
  const list = Object.values(ex)
    .filter((r) => r.best && (!q.trim() || r.name.toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => b.last.localeCompare(a.last))
  const one = e1rm(num(kg), Math.round(num(reps)))
  const runLines = [
    run.long && `Lâu nhất: ${fmt(run.long.mi, 0)} phút (${run.long.name || ''}, ${dShort(run.long.date)})`,
    run.far && `Xa nhất: ${fmt(run.far.km, 2)} km (${dShort(run.far.date)})`,
    run.fast && `Treadmill nhanh nhất: ${fmt(run.fast.sp)} km/h (${dShort(run.fast.date)})`,
  ].filter(Boolean)

  return (
    <section className="view">
      <h2>Kỷ lục cá nhân</h2>
      <p className="sub">1RM ước tính theo công thức Epley: kg × (1 + lần ÷ 30). Chính xác nhất với hiệp dưới 10 lần.</p>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm bài tập…" aria-label="Tìm bài tập" />
      <div style={{ marginTop: 12 }}>
        {run.any && (
          <div className="card pr" style={{ marginBottom: 10, borderColor: 'var(--run)' }}>
            <div><h4>Chạy / đi bộ</h4>{runLines.map((t) => <p key={t}>{t}</p>)}</div>
            <div className="big" style={{ color: 'var(--run)' }}>
              {fmt(run.month, 0)}<small> phút</small><p style={{ textAlign: 'right' }}>tháng này</p>
            </div>
          </div>
        )}
        {list.length ? (
          list.map((r) => (
            <div key={r.name} className="card pr" style={{ marginBottom: 10 }}>
              <div>
                <h4>
                  {r.name}
                  <button type="button" className="ii sm" aria-label={`Nhóm cơ được tác động: ${r.name}`} onClick={() => onInfo(r.name)}>i</button>
                </h4>
                <p>Nặng nhất: {fmt(r.max)} kg × {r.maxR} ({dShort(r.maxD)})</p>
                <p>1RM tốt nhất từ {fmt(r.bs.kg)} kg × {r.bs.rp} · {dShort(r.bs.date)}</p>
              </div>
              <div className="big">{fmt(r.best, 1)}<small> kg</small><p style={{ textAlign: 'right' }}>1RM ước tính</p></div>
              <Spark pts={r.pts} />
            </div>
          ))
        ) : (
          <div className="empty">{q ? 'Không có bài tập khớp.' : 'Ghi lại vài buổi tập tạ, kỷ lục của từng bài sẽ hiện ở đây.'}</div>
        )}
      </div>
      <details className="card calc" style={{ marginTop: 12 }}>
        <summary>Tính 1RM nhanh</summary>
        <div className="row" style={{ marginTop: 10 }}>
          <label className="lab">Mức tạ (kg)<input inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value)} /></label>
          <label className="lab">Số lần<input inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value)} /></label>
        </div>
        <div className="onerm">{one ? `≈ ${fmt(one, 1)} kg` : 'Nhập mức tạ và số lần'}</div>
        {one > 0 && (
          <table>
            <thead><tr><th>% 1RM</th><th>Mức tạ</th><th>Khoảng số lần</th></tr></thead>
            <tbody>
              {PCT.map(([p, rr]) => (
                <tr key={p}><td>{p}%</td><td>{fmt(Math.round((one * p) / 100 / 2.5) * 2.5)} kg</td><td>{rr}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </details>
    </section>
  )
}
