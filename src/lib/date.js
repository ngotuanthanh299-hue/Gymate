// Tiện ích ngày tháng. Ngày luôn ở dạng chuỗi 'YYYY-MM-DD' theo giờ máy người dùng.
export const WDL = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7']

export const pad = (n) => String(n).padStart(2, '0')
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parse = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const today = () => ymd(new Date())
export const addDays = (s, n) => {
  const d = parse(s)
  d.setDate(d.getDate() + n)
  return ymd(d)
}
export const addMonth = (m, n) => {
  const [y, mm] = m.split('-').map(Number)
  const d = new Date(y, mm - 1 + n, 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}
export const daysInMonth = (m) => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate()
export const mLabel = (m) => `Tháng ${+m.slice(5, 7)}, ${m.slice(0, 4)}`
export const dShort = (s) => {
  const d = parse(s)
  return `${d.getDate()}/${d.getMonth() + 1}/${String(d.getFullYear()).slice(2)}`
}
export const dayTitle = (s) => {
  const d = parse(s)
  return `${WDL[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}`
}
export const isDate = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s)
