import MuscleFigure from './MuscleFigure.jsx'
import { findEx, MUS, KIND_TXT } from '../lib/exercises.js'
import { records, fmt } from '../lib/stats.js'

// Trang "i": nhóm cơ được tác động + thành tích của người dùng với bài tập này.
export default function ExerciseInfo({ name, sessions, onBack }) {
  const x = findEx(name)
  const r = records(sessions).ex[name.trim().toLowerCase()]
  return (
    <>
      <div className="edh">
        <button className="x" onClick={onBack} aria-label="Quay lại">‹</button>
        <h3 id="info-title">{name}</h3>
      </div>
      <div className="ib2">
        <div className="body">
          <MuscleFigure ex={x} />
          <div className="bl"><span>Mặt trước</span><span>Mặt sau</span></div>
          <div className="mlegend" style={{ justifyContent: 'center', marginTop: 8 }}>
            <span><i />Cơ chính</span>
            <span><i className="s" />Cơ phụ</span>
          </div>
        </div>
        {x ? (
          <>
            <div className="mrow">
              <h4>Cơ chính</h4>
              <div className="mchips">{x.p.map((m) => <span key={m} className="mc">{MUS[m]}</span>)}</div>
            </div>
            {x.s.length > 0 && (
              <div className="mrow">
                <h4>Cơ phụ (hỗ trợ)</h4>
                <div className="mchips">{x.s.map((m) => <span key={m} className="mc s">{MUS[m]}</span>)}</div>
              </div>
            )}
            <p className="sub" style={{ margin: 0 }}>{KIND_TXT[x.k]}</p>
          </>
        ) : (
          <p className="sub" style={{ margin: 0 }}>Đây là bài bạn tự thêm nên chưa có thông tin nhóm cơ.</p>
        )}
        {r && (
          <div className="mrow">
            <h4>Thành tích của bạn</h4>
            <div className="stat3">
              <div><b>{r.times}</b><span>lần đã tập</span></div>
              {r.best > 0 && <div><b>{fmt(r.best, 1)}</b><span>1RM ước tính (kg)</span></div>}
              {r.best > 0 && <div><b>{fmt(r.max)}</b><span>nặng nhất (kg × {r.maxR})</span></div>}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
