import { FR, BK } from '../lib/exercises.js'

// Hình người mặt trước + mặt sau; nhóm cơ chính tô đậm, nhóm cơ phụ tô nhạt.
// Các hình vẽ là chuỗi SVG cố định trong code (không lấy từ người dùng) nên chèn trực tiếp được.
export default function MuscleFigure({ ex }) {
  const cls = (m) => (!m ? 'fb' : ex?.p.includes(m) ? 'fp' : ex?.s.includes(m) ? 'fs' : 'fb')
  const g = (parts) => parts.map(([m, h]) => `<g class="${cls(m)}">${h}</g>`).join('')
  return (
    <svg
      viewBox="-2 0 104 106"
      role="img"
      aria-label="Hình nhóm cơ mặt trước và mặt sau"
      dangerouslySetInnerHTML={{ __html: `${g(FR)}<g transform="translate(52 0)">${g(BK)}</g>` }}
    />
  )
}
