// Tính toán: 1RM, kỷ lục, chuỗi ngày tập, mô tả bài tập.
import { addDays, today } from './date.js'
import { RUNTAG } from './exercises.js'

export const num = (v) => {
  const x = parseFloat(String(v ?? '').replace(',', '.'))
  return Number.isFinite(x) && x > 0 ? x : 0
}
// Công thức Epley
export const e1rm = (kg, reps) => (kg > 0 && reps > 0 ? (reps === 1 ? kg : kg * (1 + reps / 30)) : 0)
export const fmt = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('vi-VN')
export const isRunEx = (e) => !!e.kind && e.kind !== 'gym'

export function streaks(days) {
  // days: mảng ngày đã sắp xếp tăng dần, không trùng
  let best = 0, run = 0, prev = null
  for (const d of days) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1
    if (run > best) best = run
    prev = d
  }
  const set = new Set(days)
  let cur = 0
  let s = set.has(today()) ? today() : addDays(today(), -1)
  while (set.has(s)) { cur++; s = addDays(s, -1) }
  return { cur, best }
}

export const pastSessions = (sessions) => sessions.filter((s) => s.date <= today())
export const trainingDays = (sessions) => [...new Set(pastSessions(sessions).map((s) => s.date))].sort()

export const sessionKinds = (s) => ({
  gym: (s.ex || []).some((e) => !isRunEx(e)) || (s.tags || []).some((t) => !RUNTAG.has(t)),
  run: (s.ex || []).some(isRunEx) || (s.tags || []).some((t) => RUNTAG.has(t)),
})

export function exLine(e) {
  const km = num(e.km), mi = num(e.min), sp = num(e.spd), inc = num(e.inc)
  if (e.kind === 'tread')
    return [mi && `${fmt(mi, 0)} phút`, sp && `${fmt(sp)} km/h`, inc && `dốc ${fmt(inc)}%`, sp && mi && `≈ ${fmt((sp * mi) / 60, 2)} km`]
      .filter(Boolean).join(' · ')
  if (isRunEx(e)) return [km && `${fmt(km, 2)} km`, mi && `${fmt(mi, 0)} phút`].filter(Boolean).join(' · ')
  return (e.sets || [])
    .filter((r) => num(r.kg) || num(r.reps))
    .map((r) => `${r.n || 1}×${fmt(num(r.kg))}kg×${r.reps || 0}`)
    .join(', ')
}

// Thống kê kỷ lục. exclude: id buổi tập bỏ qua (khi đang sửa chính buổi đó).
export function records(sessions, exclude) {
  const ex = {}
  const run = { month: 0, long: null, far: null, fast: null, any: false }
  const cm = today().slice(0, 7)
  for (const s of pastSessions(sessions)) {
    if (s.id === exclude) continue
    for (const e of s.ex || []) {
      if (isRunEx(e)) {
        const mi = num(e.min), sp = num(e.spd)
        const km = e.kind === 'tread' ? (sp * mi) / 60 : num(e.km)
        if (!mi && !km) continue
        run.any = true
        if (s.date.startsWith(cm)) run.month += mi
        if (mi && (!run.long || mi > run.long.mi)) run.long = { mi, date: s.date, name: e.name }
        if (km && (!run.far || km > run.far.km)) run.far = { km, date: s.date }
        if (e.kind === 'tread' && sp && (!run.fast || sp > run.fast.sp)) run.fast = { sp, date: s.date }
        continue
      }
      const name = (e.name || '').trim()
      if (!name) continue
      const k = name.toLowerCase()
      const r = ex[k] || (ex[k] = { name, best: 0, bs: null, max: 0, maxR: 0, maxD: '', pts: {}, last: '', times: 0 })
      r.times++
      for (const x of e.sets || []) {
        const kg = num(x.kg), rp = Math.round(num(x.reps))
        if (!kg || !rp) continue
        const v = e1rm(kg, rp)
        if (v > r.best) { r.best = v; r.bs = { kg, rp, date: s.date } }
        if (kg > r.max || (kg === r.max && rp > r.maxR)) { r.max = kg; r.maxR = rp; r.maxD = s.date }
        r.pts[s.date] = Math.max(r.pts[s.date] || 0, v)
      }
      if (s.date > r.last) r.last = s.date
    }
  }
  return { ex, run }
}
