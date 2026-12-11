import { useState } from 'react'
import { supabase, errText } from '../lib/api.js'

// mode: login | signup | forgot | reset (đặt mật khẩu mới sau khi bấm link trong email)
export default function AuthPage({ initialMode = 'login', onResetDone }) {
  const [mode, setMode] = useState(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')

  const go = (m) => { setMode(m); setErr(''); setOk('') }
  const redirectTo = window.location.origin + window.location.pathname

  const submit = async (e) => {
    e.preventDefault()
    setErr(''); setOk(''); setBusy(true)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) throw error
      } else if (mode === 'signup') {
        if (!name.trim()) throw new Error('Hãy nhập tên hiển thị.')
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { display_name: name.trim() }, emailRedirectTo: redirectTo },
        })
        if (error) throw error
        if (!data.session) setOk('Đã tạo tài khoản. Hãy mở email xác nhận rồi quay lại đăng nhập.')
      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo })
        if (error) throw error
        setOk('Đã gửi email đặt lại mật khẩu. Hãy kiểm tra hộp thư (cả mục Spam).')
      } else if (mode === 'reset') {
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
        onResetDone?.()
      }
    } catch (e2) {
      setErr(errText(e2))
    }
    setBusy(false)
  }

  const title = { login: 'Đăng nhập', signup: 'Tạo tài khoản', forgot: 'Quên mật khẩu', reset: 'Đặt mật khẩu mới' }[mode]
  return (
    <main className="auth">
      <div className="brand">
        <h1>Gymate</h1>
        <p>Sổ tập gym và chạy bộ, thi đua chuỗi ngày tập cùng bạn bè.</p>
      </div>
      <form onSubmit={submit} className="card" style={{ padding: 18 }}>
        <h2 style={{ fontSize: 30, fontWeight: 800 }}>{title}</h2>
        {mode === 'signup' && (
          <label className="lab">Tên hiển thị<input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="nickname" required /></label>
        )}
        {mode !== 'reset' && (
          <label className="lab">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></label>
        )}
        {mode !== 'forgot' && (
          <label className="lab">
            {mode === 'reset' ? 'Mật khẩu mới' : 'Mật khẩu'}
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          </label>
        )}
        {err && <p className="err">{err}</p>}
        {ok && <p className="ok">{ok}</p>}
        <button className="btn pri" disabled={busy}>{busy ? 'Đang xử lý…' : title}</button>
        <div className="rowx">
          {mode === 'login' && <><button type="button" className="linkb" onClick={() => go('signup')}>Tạo tài khoản mới</button><button type="button" className="linkb" onClick={() => go('forgot')}>Quên mật khẩu?</button></>}
          {(mode === 'signup' || mode === 'forgot') && <button type="button" className="linkb" onClick={() => go('login')}>‹ Quay lại đăng nhập</button>}
        </div>
      </form>
    </main>
  )
}
