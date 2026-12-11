import { useState } from 'react'
import SessionCard from '../components/SessionCard.jsx'
import { mLabel } from '../lib/date.js'

export default function HistoryPage({ sessions, onOpen }) {
  const [filt, setFilt] = useState('')
  const all = [...sessions].sort((a, b) => b.date.localeCompare(a.date) || String(b.t).localeCompare(String(a.t)))
  const used = [...new Set(all.flatMap((s) => s.tags))]
  const f = used.includes(filt) ? filt : ''
  const list = f ? all.filter((s) => s.tags.includes(f)) : all

  const groups = []
  for (const s of list) {
    const m = s.date.slice(0, 7)
    if (!groups.length || groups[groups.length - 1].m !== m) groups.push({ m, items: [] })
    groups[groups.length - 1].items.push(s)
  }

  return (
    <section className="view">
      <h2>Lịch sử</h2>
      <div className="chips">
        {['', ...used].map((t) => (
          <button key={t || 'all'} className="chip" aria-pressed={t === f} onClick={() => setFilt(t)}>{t || 'Tất cả'}</button>
        ))}
      </div>
      {!list.length && <div className="empty">Chưa có buổi tập nào được ghi lại.<br />Bấm nút “Buổi tập” để bắt đầu.</div>}
      {groups.map((g) => (
        <div key={g.m}>
          <div className="mh">{mLabel(g.m)} · {g.items.length} buổi</div>
          {g.items.map((s) => <SessionCard key={s.id} s={s} showDate onOpen={onOpen} />)}
        </div>
      ))}
    </section>
  )
}
