import { RUNTAG } from '../lib/exercises.js'
import { exLine } from '../lib/stats.js'
import { dayTitle, today } from '../lib/date.js'

export const Tag = ({ t }) => <span className={`tg${RUNTAG.has(t) ? ' r' : ''}`}>{t}</span>

export default function SessionCard({ s, showDate, onOpen }) {
  const future = s.date > today()
  const open = () => onOpen(s)
  return (
    <div
      className={`sess${future ? ' plan' : ''}`}
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          open()
        }
      }}
    >
      {showDate && <div className="dt">{dayTitle(s.date)}</div>}
      <div className="st">
        {s.tags.length ? s.tags.map((t) => <Tag key={t} t={t} />) : <span className="tg">Buổi tập</span>}
        {future && <span className="pl">Kế hoạch</span>}
      </div>
      {s.ex.length > 0 && (
        <ul>
          {s.ex.map((e, i) => (
            <li key={i}>
              <b>{e.name || 'Bài tập'}</b> <span>{exLine(e)}</span>
            </li>
          ))}
        </ul>
      )}
      {s.note && <p className="nt">{s.note}</p>}
    </div>
  )
}
