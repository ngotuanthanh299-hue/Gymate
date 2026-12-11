// Thư viện bài tập, nhóm cơ và hình người minh hoạ.

export const TAGS = [
  ['Nhóm cơ', ['Ngực', 'Lưng', 'Vai', 'Tay trước', 'Tay sau', 'Chân', 'Mông', 'Bụng']],
  ['Chạy & đi bộ', ['Chạy bộ', 'Đi bộ']],
]
export const TAG_ORDER = TAGS.flatMap((g) => g[1])
// 'Cardio' giữ lại để hiển thị đúng các buổi tập cũ
export const RUNTAG = new Set(['Cardio', 'Chạy bộ', 'Đi bộ'])

export const MUS = {
  chest: 'Ngực', back: 'Lưng', shoulders: 'Vai', biceps: 'Tay trước',
  triceps: 'Tay sau', legs: 'Chân', glutes: 'Mông', abs: 'Bụng',
}
export const T2M = Object.fromEntries(Object.entries(MUS).map(([k, v]) => [v, k]))

// [tên, nhóm cơ chính, nhóm cơ phụ, loại]; loại: gym | tread (treadmill) | free (chạy/đi bộ tự do)
const RAW = [
  ['Bench press', 'chest', 'triceps shoulders'], ['Incline bench press', 'chest shoulders', 'triceps'],
  ['Đẩy ngực tạ đơn', 'chest', 'triceps shoulders'], ['Đẩy ngực dốc tạ đơn', 'chest shoulders', 'triceps'],
  ['Ép ngực cáp', 'chest', 'shoulders'], ['Ép ngực máy (pec deck)', 'chest', ''],
  ['Dips', 'chest triceps', 'shoulders'], ['Hít đất', 'chest', 'triceps shoulders abs'],
  ['Deadlift', 'back legs glutes', 'abs'], ['Kéo xà', 'back', 'biceps'], ['Lat pulldown', 'back', 'biceps'],
  ['Chèo tạ đòn', 'back', 'biceps shoulders'], ['Chèo tạ đơn', 'back', 'biceps'], ['Chèo cáp ngồi', 'back', 'biceps'],
  ['Nhún vai (shrug)', 'back', 'shoulders'], ['Face pull', 'shoulders back', ''],
  ['Overhead press', 'shoulders', 'triceps'], ['Đẩy vai tạ đơn', 'shoulders', 'triceps'], ['Arnold press', 'shoulders', 'triceps'],
  ['Dang tạ ngang', 'shoulders', ''], ['Dang tạ trước', 'shoulders', ''], ['Bay vai sau', 'shoulders', 'back'],
  ['Cuốn tạ đòn', 'biceps', ''], ['Cuốn tạ đơn', 'biceps', ''], ['Hammer curl', 'biceps', ''], ['Cuốn cáp', 'biceps', ''],
  ['Preacher curl', 'biceps', ''],
  ['Đẩy cáp tay sau', 'triceps', ''], ['Skull crusher', 'triceps', ''], ['Đẩy tạ đơn qua đầu', 'triceps', 'shoulders'],
  ['Close-grip bench press', 'triceps', 'chest shoulders'],
  ['Squat', 'legs glutes', 'abs back'], ['Front squat', 'legs', 'glutes abs'], ['Leg press', 'legs', 'glutes'],
  ['Bulgarian split squat', 'legs glutes', ''], ['Lunge', 'legs glutes', ''], ['Romanian deadlift', 'legs glutes', 'back'],
  ['Leg curl', 'legs', ''], ['Leg extension', 'legs', ''], ['Bắp chân đứng', 'legs', ''],
  ['Hip thrust', 'glutes', 'legs'], ['Glute bridge', 'glutes', 'legs'], ['Đá chân cáp', 'glutes', ''], ['Hip abduction máy', 'glutes', ''],
  ['Plank', 'abs', 'shoulders'], ['Gập bụng treo xà', 'abs', ''], ['Cable crunch', 'abs', ''], ['Gập bụng (crunch)', 'abs', ''],
  ['Russian twist', 'abs', ''], ['Ab wheel', 'abs', 'shoulders back'],
  ['Treadmill', 'legs', 'glutes', 'tread'], ['Chạy bộ tự do', 'legs', 'glutes', 'free'], ['Đi bộ tự do', 'legs', 'glutes', 'free'],
]
const words = (s) => s.split(' ').filter(Boolean)
export const LIB = RAW.map(([n, p, s, k]) => ({ n, p: words(p), s: words(s), k: k || 'gym' }))
export const LIBN = Object.fromEntries(LIB.map((x) => [x.n.toLowerCase(), x]))
export const findEx = (name) => LIBN[String(name || '').trim().toLowerCase()] || null

export const priTxt = (x) => (x ? x.p.map((m) => MUS[m]).join(', ') : 'Bài tự thêm')
export const KIND_TXT = {
  gym: 'Bài tạ',
  tread: 'Treadmill: ghi số phút, tốc độ, độ dốc',
  free: 'Chạy / đi bộ tự do: ghi số phút',
}

// Hình người: mặt trước (FR) và mặt sau (BK). Mỗi phần gắn với một nhóm cơ ('' = phần không tô).
export const FR = [
  ['', '<circle cx="24" cy="9" r="6"/>'],
  ['shoulders', '<ellipse cx="13" cy="24" rx="5" ry="4.5"/><ellipse cx="35" cy="24" rx="5" ry="4.5"/>'],
  ['chest', '<rect x="15" y="20.5" width="8.6" height="11" rx="3"/><rect x="24.4" y="20.5" width="8.6" height="11" rx="3"/>'],
  ['abs', '<rect x="17.5" y="32.5" width="13" height="18.5" rx="3"/>'],
  ['biceps', '<ellipse cx="9.5" cy="35" rx="3.2" ry="6.5"/><ellipse cx="38.5" cy="35" rx="3.2" ry="6.5"/>'],
  ['', '<ellipse cx="7.5" cy="50" rx="2.7" ry="6.5"/><ellipse cx="40.5" cy="50" rx="2.7" ry="6.5"/><rect x="16.5" y="52" width="15" height="5.5" rx="2"/>'],
  ['legs', '<rect x="15.5" y="58.5" width="7.8" height="24" rx="3.5"/><rect x="24.7" y="58.5" width="7.8" height="24" rx="3.5"/>'],
  ['', '<rect x="16.5" y="84" width="6" height="20" rx="3"/><rect x="25.5" y="84" width="6" height="20" rx="3"/>'],
]
export const BK = [
  ['', '<circle cx="24" cy="9" r="6"/>'],
  ['shoulders', '<ellipse cx="13" cy="24" rx="5" ry="4.5"/><ellipse cx="35" cy="24" rx="5" ry="4.5"/>'],
  ['back', '<path d="M16.5 19.5Q24 17 31.5 19.5L30.5 49Q24 52 17.5 49Z"/>'],
  ['triceps', '<ellipse cx="9.5" cy="35" rx="3.2" ry="6.5"/><ellipse cx="38.5" cy="35" rx="3.2" ry="6.5"/>'],
  ['', '<ellipse cx="7.5" cy="50" rx="2.7" ry="6.5"/><ellipse cx="40.5" cy="50" rx="2.7" ry="6.5"/>'],
  ['glutes', '<ellipse cx="20" cy="57" rx="4.6" ry="5.2"/><ellipse cx="28" cy="57" rx="4.6" ry="5.2"/>'],
  ['legs', '<rect x="15.5" y="63" width="7.8" height="20" rx="3.5"/><rect x="24.7" y="63" width="7.8" height="20" rx="3.5"/><ellipse cx="19.4" cy="93" rx="3.3" ry="9.5"/><ellipse cx="28.6" cy="93" rx="3.3" ry="9.5"/>'],
]

// Danh sách bài tập gợi ý theo các nhóm cơ / chạy-đi bộ đã chọn trong tên buổi tập.
export function exercisesFor(tags, showAll, ownNames = []) {
  const ms = tags.map((t) => T2M[t]).filter(Boolean)
  const run = tags.some((t) => t === 'Chạy bộ' || t === 'Đi bộ')
  const filtered = !showAll && (ms.length > 0 || run)
  if (!filtered) {
    const own = ownNames.filter((n) => n && !findEx(n)).map((n) => ({ n, p: [], s: [], k: 'gym', own: true }))
    return { list: [...LIB, ...own], filtered, ms, run }
  }
  const score = (x) => ms.filter((m) => x.p.includes(m)).length * 2 + ms.filter((m) => x.s.includes(m)).length
  const list = LIB.filter((x) => (x.k === 'gym' ? score(x) > 0 : run)).sort(
    (a, b) => (a.k === 'gym') - (b.k === 'gym') || score(b) - score(a),
  )
  return { list, filtered, ms, run }
}
