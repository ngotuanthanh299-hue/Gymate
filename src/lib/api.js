// Mọi thao tác với Supabase nằm ở đây.
import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_KEY } from '../config.js'
import { isDate } from './date.js'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})

const must = ({ data, error }) => {
  if (error) throw error
  return data
}

// Chuyển lỗi Supabase thành câu tiếng Việt dễ hiểu
export function errText(e) {
  const m = String(e?.message || e || '')
  if (/invalid login credentials/i.test(m)) return 'Email hoặc mật khẩu không đúng.'
  if (/email not confirmed/i.test(m)) return 'Email chưa được xác nhận. Hãy mở thư xác nhận trong hộp thư của bạn.'
  if (/already registered|already been registered/i.test(m)) return 'Email này đã có tài khoản. Hãy đăng nhập.'
  if (/password should be at least/i.test(m)) return 'Mật khẩu cần ít nhất 6 ký tự.'
  if (/rate limit|too many/i.test(m)) return 'Thao tác quá nhanh, hãy thử lại sau ít phút.'
  if (/row-level security|permission denied|42501/i.test(m)) return 'Bạn không có quyền thực hiện thao tác này.'
  if (/does not exist|could not find the (table|function)|PGRST20[25]/i.test(m))
    return 'Cơ sở dữ liệu chưa được cài đặt: hãy chạy file supabase/schema.sql trong Supabase (SQL Editor).'
  if (/failed to fetch|network/i.test(m)) return 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'
  return m || 'Đã có lỗi xảy ra.'
}

// ---- Hồ sơ ----
export async function getProfile(userId) {
  return must(await supabase.from('profiles').select('id, display_name, role, banned').eq('id', userId).maybeSingle())
}
export async function updateDisplayName(userId, name) {
  must(await supabase.from('profiles').update({ display_name: name.trim().slice(0, 40) }).eq('id', userId))
}

// ---- Buổi tập ----
const fromRow = (r) => ({ id: r.id, date: r.date, tags: r.tags || [], note: r.note || '', ex: Array.isArray(r.exercises) ? r.exercises : [], t: r.created_at })

export async function listSessions() {
  const rows = must(await supabase.from('sessions').select('id, date, tags, note, exercises, created_at').order('date', { ascending: false }))
  return rows.map(fromRow).filter((s) => isDate(s.date))
}
export async function saveSession(userId, s) {
  const row = { id: s.id, user_id: userId, date: s.date, tags: s.tags, note: s.note, exercises: s.ex }
  return fromRow(must(await supabase.from('sessions').upsert(row).select('id, date, tags, note, exercises, created_at').single()))
}
export async function deleteSession(id) {
  must(await supabase.from('sessions').delete().eq('id', id))
}

// ---- Bảng xếp hạng ----
export async function leaderboard(month, todayStr) {
  return must(await supabase.rpc('leaderboard', { p_month: `${month}-01`, p_today: todayStr })) || []
}

// ---- Quản trị ----
export async function adminUsers(todayStr) {
  return must(await supabase.rpc('admin_users', { p_today: todayStr })) || []
}
export async function adminUpdateUser(id, role, banned, name) {
  must(await supabase.rpc('admin_update_user', { p_id: id, p_role: role, p_banned: banned, p_name: name }))
}
export async function adminDeleteUser(id) {
  must(await supabase.rpc('admin_delete_user', { p_id: id }))
}
