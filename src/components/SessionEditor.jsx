import { useMemo, useState } from 'react'
import { TAGS, TAG_ORDER, RUNTAG, MUS, findEx, priTxt, exercisesFor } from '../lib/exercises.js'
import { num, e1rm, fmt, isRunEx, records } from '../lib/stats.js'
import { isDate, today } from '../lib/date.js'
import { errText } from '../lib/api.js'
import { Tag } from './SessionCard.jsx'

const newSet = () => ({ n: 1, kg: '', reps: '' })
const uuid = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
      })

// Làm sạch dữ liệu trước khi lưu
function clean(d) {
  const nm = (e) => (e.name || '').trim()
  const ex = d.ex
    .map((e) =>
      e.kind === 'tread'
        ? { kind: 'tread', name: nm(e), min: num(e.min), spd: num(e.spd), inc: num(e.inc) }
        : isRunEx(e)
          ? { kind: 'free', name: nm(e), min: num(e.min), ...(num(e.km) ? { km: num(e.km) } : {}) }
          : {
              kind: 'gym',
              name: nm(e),
              sets: (e.sets || [])
                .map((r) => ({ n: Math.max(1, Math.round(num(r.n)) || 1), kg: num(r.kg), reps: Math.round(num(r.reps)) }))
                .filter((r) => r.kg || r.reps),
            },
    )
    .filter((e) => e.name)
  return { id: d.id, date: d.date, tags: [...d.tags], note: (d.note || '').trim(), ex }
}

export default function SessionEditor({ initial, date, sessions, onSave, onDelete, onClose, onInfo }) {
  const isNew = !initial
  const [draft, setDraft] = useState(() =>
    initial ? JSON.parse(JSON.stringify(initial)) : { id: uuid(), date, tags: [], note: '', ex: [] },
  )
  const [tagOpen, setTagOpen] = useState(false)
  const [pick, setPick] = useState({ i: null, q: '', all: false })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const prev = useMemo(() => records(sessions, initial?.id).ex, [sessions, initial])
  const ownNames = useMemo(
    () => [...new Set(sessions.flatMap((s) => s.ex.filter((e) => !isRunEx(e)).map((e) => (e.name || '').trim())))],
    [sessions],
  )

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }))
  const updEx = (i, fn) => setDraft((d) => ({ ...d, ex: d.ex.map((e, j) => (j === i ? fn(e) : e)) }))

  const toggleTag = (t, on) =>
    setDraft((d) => {
      const tags = on ? [...d.tags, t] : d.tags.filter((x) => x !== t)
      tags.sort((a, b) => TAG_ORDER.indexOf(a) - TAG_ORDER.indexOf(b))
      return { ...d, tags }
    })

  const addExercise = () => {
    setDraft((d) => ({ ...d, ex: [...d.ex, { kind: 'gym', name: '', sets: [newSet()] }] }))
    setPick({ i: draft.ex.length, q: '', all: false })
    setTagOpen(false)
  }

  const choose = (i, name) => {
    const x = findEx(name)
    const kind = x ? x.k : 'gym'
    updEx(i, (e) => {
      const n = { ...e, name: x ? x.n : name.trim() }
      if (kind !== (e.kind || 'gym')) {
        n.kind = kind
        if (kind === 'gym') n.sets = [newSet()]
        else delete n.sets
      }
      if (kind === 'gym' && !(n.sets || []).length) n.sets = [newSet()]
      return n
    })
    setPick({ i: null, q: '', all: false })
  }

  const save = async () => {
    if (busy) return
    if (!isDate(draft.date)) return setErr('Hãy chọn ngày tập.')
    const s = clean(draft)
    if (!s.tags.length && !s.ex.length) return setErr('Chọn ít nhất một nhóm cơ hoặc thêm một bài tập.')
    setErr('')
    setBusy(true)
    try {
      await onSave(s, isNew)
    } catch (e) {
      setErr('Không lưu được: ' + errText(e))
      setBusy(false)
    }
  }

  const summary = (e) => {
    if (e.kind === 'tread') {
      const mi = num(e.min), sp = num(e.spd)
      return mi && sp ? <>Quãng đường ≈ <b>{fmt((sp * mi) / 60, 2)} km</b></> : null
    }
    if (isRunEx(e)) return null
    let sets = 0, vol = 0, best = 0
    for (const r of e.sets || []) {
      const n = Math.round(num(r.n)) || 1, kg = num(r.kg), rp = Math.round(num(r.reps))
      if (!kg && !rp) continue
      sets += n
      vol += n * kg * rp
      best = Math.max(best, e1rm(kg, rp))
    }
    if (!sets) return null
    const p = prev[(e.name || '').trim().toLowerCase()]
    return (
      <>
        <b>{sets} hiệp</b> · khối lượng {fmt(vol, 0)} kg
        {best > 0 && <> · 1RM ước tính <b>{fmt(best, 1)} kg</b></>}
        {best > 0 && p && best > p.best + 0.05 && draft.date <= today() && <span className="newpr">Kỷ lục mới</span>}
      </>
    )
  }

  const pickerList = (i) => {
    const { list, filtered, ms, run } = exercisesFor(draft.tags, pick.all, ownNames)
    const q = pick.q.trim().toLowerCase()
    const cur = (draft.ex[i].name || '').toLowerCase()
    const shown = q ? list.filter((x) => x.n.toLowerCase().includes(q)) : list
    const label = filtered
      ? 'Bài tập cho: ' + [...ms.map((m) => MUS[m]), run ? 'Chạy / đi bộ' : ''].filter(Boolean).join(', ')
      : 'Tất cả bài tập'
    return (
      <div className="ppl">
        <div className="pph">
          <span>{label}</span>
          {draft.tags.length > 0 && (
            <button type="button" onClick={() => setPick((p) => ({ ...p, all: !p.all }))}>
              {pick.all ? 'Chỉ nhóm đã chọn' : 'Xem tất cả'}
            </button>
          )}
        </div>
        {shown.map((x) => (
          <button type="button" key={x.n} className="po" aria-selected={x.n.toLowerCase() === cur} onClick={() => choose(i, x.n)}>
            <span><b>{x.n}</b><small>{priTxt(x.own ? null : x)}</small></span>
          </button>
        ))}
        {q && !list.some((x) => x.n.toLowerCase() === q) && (
          <button type="button" className="po" onClick={() => choose(i, pick.q)}>
            <span><b>+ Dùng tên “{pick.q.trim()}”</b><small>Thêm bài tạ của riêng bạn</small></span>
          </button>
        )}
        {!shown.length && !q && <p className="sum">Không có bài tập cho lựa chọn này.</p>}
      </div>
    )
  }

  return (
    <>
      <div className="edh">
        <button className="x" onClick={onClose} aria-label="Đóng">×</button>
        <h3 id="ed-title">{isNew ? 'Buổi tập mới' : 'Sửa buổi tập'}</h3>
        <button className="btn pri" onClick={save} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
      </div>
      <div
        className="edb"
        onClick={(e) => {
          if (tagOpen && !e.target.closest('.ms')) setTagOpen(false)
        }}
      >
        <label className="lab">
          Ngày
          <input type="date" value={draft.date} onChange={(e) => set({ date: e.target.value })} />
        </label>

        <div className="lab">
          <span id="tag-label">Tên buổi tập (chọn được nhiều)</span>
          <div className="ms">
            <button type="button" className="msb" aria-expanded={tagOpen} aria-labelledby="tag-label" onClick={() => setTagOpen((o) => !o)}>
              {draft.tags.length ? draft.tags.map((t) => <Tag key={t} t={t} />) : <span className="ph">Chọn nhóm cơ hoặc chạy / đi bộ</span>}
            </button>
            {tagOpen && (
              <div className="msp">
                {TAGS.map(([group, list]) => (
                  <div key={group}>
                    <h5>{group}</h5>
                    <div className="opts">
                      {list.map((t) => (
                        <label key={t} className={`opt${RUNTAG.has(t) ? ' r' : ''}`}>
                          <input type="checkbox" checked={draft.tags.includes(t)} onChange={(e) => toggleTag(t, e.target.checked)} />
                          <span>{t}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                <button type="button" className="btn" style={{ justifySelf: 'end' }} onClick={() => setTagOpen(false)}>Xong</button>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          {draft.ex.length === 0 && <div className="empty">Chưa có bài tập. Bấm “+ Thêm bài tập” bên dưới.</div>}
          {draft.ex.map((e, i) => {
            const x = findEx(e.name)
            const open = pick.i === i
            const field = (k, label) => (
              <label className="lab">
                {label}
                <input inputMode="decimal" value={e[k] ?? ''} onChange={(ev) => updEx(i, (o) => ({ ...o, [k]: ev.target.value }))} />
              </label>
            )
            return (
              <div className="exc" key={i}>
                <div className="exh">
                  <button
                    type="button"
                    className="pick"
                    aria-expanded={open}
                    onClick={() => setPick(open ? { i: null, q: '', all: false } : { i, q: '', all: false })}
                  >
                    {e.name ? (
                      <span><b>{e.name}</b><small>{priTxt(x)}</small></span>
                    ) : (
                      <span className="ph">Chọn bài tập</span>
                    )}
                  </button>
                  {e.name && (
                    <button type="button" className="ii" aria-label={`Nhóm cơ được tác động: ${e.name}`} onClick={() => onInfo(e.name)}>i</button>
                  )}
                  <button
                    type="button"
                    className="x"
                    aria-label="Xoá bài tập"
                    onClick={() => {
                      setDraft((d) => ({ ...d, ex: d.ex.filter((_, j) => j !== i) }))
                      setPick({ i: null, q: '', all: false })
                    }}
                  >
                    ×
                  </button>
                </div>

                {open && (
                  <div className="pp">
                    <input type="search" value={pick.q} placeholder="Tìm bài tập…" aria-label="Tìm bài tập" onChange={(ev) => setPick((p) => ({ ...p, q: ev.target.value }))} />
                    {pickerList(i)}
                  </div>
                )}

                {e.kind === 'tread' ? (
                  <div className="c3">{field('min', 'Số phút')}{field('spd', 'Tốc độ (km/h)')}{field('inc', 'Độ dốc (%)')}</div>
                ) : isRunEx(e) ? (
                  field('min', 'Thời gian (phút)')
                ) : e.name ? (
                  <>
                    <div className="sets">
                      <div className="sh"><span>Số hiệp</span><span>Mức tạ (kg)</span><span>Số lần</span><span /></div>
                      {(e.sets || []).map((r, j) => {
                        const upd = (k) => (ev) =>
                          updEx(i, (o) => ({ ...o, sets: o.sets.map((rr, jj) => (jj === j ? { ...rr, [k]: ev.target.value } : rr)) }))
                        return (
                          <div className="sr" key={j}>
                            <input inputMode="numeric" value={r.n} onChange={upd('n')} aria-label="Số hiệp" />
                            <input inputMode="decimal" value={r.kg} onChange={upd('kg')} aria-label="Mức tạ" />
                            <input inputMode="numeric" value={r.reps} onChange={upd('reps')} aria-label="Số lần" />
                            <button type="button" className="x" aria-label="Xoá dòng" onClick={() => updEx(i, (o) => ({ ...o, sets: o.sets.filter((_, jj) => jj !== j) }))}>×</button>
                          </div>
                        )
                      })}
                    </div>
                    <button
                      type="button"
                      className="addset"
                      onClick={() => updEx(i, (o) => ({ ...o, sets: [...(o.sets || []), o.sets?.length ? { ...o.sets[o.sets.length - 1] } : newSet()] }))}
                    >
                      + Thêm mức tạ khác
                    </button>
                  </>
                ) : null}
                <p className="sum">{summary(e)}</p>
              </div>
            )
          })}
        </div>

        <div className="adds"><button type="button" className="btn" onClick={addExercise}>+ Thêm bài tập</button></div>
        <label className="lab">
          Ghi chú
          <textarea value={draft.note} placeholder="Cảm giác hôm nay, đau mỏi, mục tiêu buổi sau…" onChange={(e) => set({ note: e.target.value })} />
        </label>
        {err && <p className="err">{err}</p>}
        {!isNew && <button type="button" className="btn dan" onClick={() => onDelete(initial)}>Xoá buổi tập này</button>}
      </div>
    </>
  )
}
