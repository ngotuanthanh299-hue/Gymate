import { useCallback, useEffect, useState } from 'react'
import { supabase, getProfile, listSessions, saveSession, deleteSession, errText } from './lib/api.js'
import { today } from './lib/date.js'
import AuthPage from './pages/AuthPage.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import RecordsPage from './pages/RecordsPage.jsx'
import LeaderboardPage from './pages/LeaderboardPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import BottomNav from './components/BottomNav.jsx'
import Modal from './components/Modal.jsx'
import SessionEditor from './components/SessionEditor.jsx'
import ExerciseInfo from './components/ExerciseInfo.jsx'
import AccountSheet from './components/AccountSheet.jsx'
import Toast from './components/Toast.jsx'

const VIEWS = ['lich', 'lich-su', 'ky-luc', 'xep-hang', 'admin']
const readHash = () => {
  const h = window.location.hash.slice(1)
  return VIEWS.includes(h) ? h : 'lich'
}
const upsertLocal = (list, s) => {
  const i = list.findIndex((x) => x.id === s.id)
  return i >= 0 ? list.map((x) => (x.id === s.id ? s : x)) : [...list, s]
}

export default function App() {
  const [auth, setAuth] = useState({ ready: false, session: null, recovery: false })
  const [profile, setProfile] = useState(null)
  const [sessions, setSessions] = useState(null)
  const [loadErr, setLoadErr] = useState('')
  const [reload, setReload] = useState(0)
  const [view, setView] = useState(readHash)
  const [sel, setSel] = useState(today())
  const [month, setMonth] = useState(today().slice(0, 7))
  const [editor, setEditor] = useState(null) // { initial, date, key }
  const [info, setInfo] = useState(null) // tên bài tập
  const [account, setAccount] = useState(false)
  const [toast, setToast] = useState(null)
  const [version, setVersion] = useState(0)

  const showToast = useCallback((msg, undo) => setToast({ msg, undo, id: Date.now() }), [])
  const hideToast = useCallback(() => setToast(null), [])

  // ---- Đăng nhập ----
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setAuth((a) => ({ ...a, ready: true, session: data.session })))
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setAuth((a) => ({
        ready: true,
        session,
        recovery: event === 'PASSWORD_RECOVERY' ? true : event === 'SIGNED_OUT' ? false : a.recovery,
      }))
    })
    return () => data.subscription.unsubscribe()
  }, [])

  // ---- Tải hồ sơ và buổi tập khi đăng nhập ----
  const uid = auth.session?.user?.id
  useEffect(() => {
    if (!uid) {
      setProfile(null)
      setSessions(null)
      return
    }
    let alive = true
    setLoadErr('')
    Promise.all([getProfile(uid), listSessions()])
      .then(([p, s]) => {
        if (!alive) return
        setProfile(p || { id: uid, display_name: '', role: 'member', banned: false })
        setSessions(s)
      })
      .catch((e) => alive && setLoadErr(errText(e)))
    return () => {
      alive = false
    }
  }, [uid, reload])

  // ---- Điều hướng bằng #hash ----
  useEffect(() => {
    const f = () => {
      setView(readHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])

  // ---- Lưu / xoá ----
  const handleSave = async (s, isNew) => {
    const saved = await saveSession(uid, s) // lỗi sẽ hiện trong màn hình sửa
    setSessions((l) => upsertLocal(l, saved))
    setVersion((v) => v + 1)
    setSel(saved.date)
    setMonth(saved.date.slice(0, 7))
    setEditor(null)
    showToast(isNew ? 'Đã lưu buổi tập' : 'Đã cập nhật buổi tập')
  }
  const handleDelete = async (s) => {
    try {
      await deleteSession(s.id)
      setSessions((l) => l.filter((x) => x.id !== s.id))
      setVersion((v) => v + 1)
      setEditor(null)
      showToast('Đã xoá buổi tập', async () => {
        try {
          const back = await saveSession(uid, s)
          setSessions((l) => upsertLocal(l, back))
          setVersion((v) => v + 1)
        } catch (e) {
          showToast(errText(e))
        }
      })
    } catch (e) {
      showToast('Không xoá được: ' + errText(e))
    }
  }

  const openEditor = (initial, date) => setEditor({ initial, date: date || today(), key: Date.now() })

  // ---- Các màn hình ----
  if (!auth.ready) return <div className="splash"><div><h1>Gymate</h1><p>Đang tải…</p></div></div>
  if (auth.recovery)
    return <AuthPage initialMode="reset" onResetDone={() => { setAuth((a) => ({ ...a, recovery: false })); showToast('Đã đổi mật khẩu') }} />
  if (!auth.session) return <AuthPage />
  if (loadErr)
    return (
      <div className="splash">
        <div className="err-box" style={{ justifyItems: 'center' }}>
          <h1>Gymate</h1>
          <p className="err">{loadErr}</p>
          <button className="btn" onClick={() => setReload((n) => n + 1)}>Thử lại</button>
          <button className="linkb" onClick={() => supabase.auth.signOut()}>Đăng xuất</button>
        </div>
      </div>
    )
  if (!profile || !sessions) return <div className="splash"><div><h1>Gymate</h1><p>Đang tải dữ liệu…</p></div></div>
  if (profile.banned)
    return (
      <div className="splash">
        <div className="err-box" style={{ justifyItems: 'center' }}>
          <h1>Gymate</h1>
          <p>Tài khoản của bạn đã bị khoá. Hãy liên hệ người quản lý app.</p>
          <button className="btn" onClick={() => supabase.auth.signOut()}>Đăng xuất</button>
        </div>
      </div>
    )

  const user = auth.session.user
  const isAdmin = profile.role === 'admin'
  const v = view === 'admin' && !isAdmin ? 'lich' : view
  const initial = (profile.display_name || user.email || '?').trim().charAt(0).toUpperCase()

  return (
    <>
      <header className="top">
        <h1>Gymate</h1>
        <button className="av" onClick={() => setAccount(true)} aria-label="Tài khoản">{initial}</button>
      </header>
      <main className="app">
        {v === 'lich' && (
          <CalendarPage sessions={sessions} name={profile.display_name} sel={sel} setSel={setSel} month={month} setMonth={setMonth}
            onOpen={(s) => openEditor(s)} onAdd={(d) => openEditor(null, d)} />
        )}
        {v === 'lich-su' && <HistoryPage sessions={sessions} onOpen={(s) => openEditor(s)} />}
        {v === 'ky-luc' && <RecordsPage sessions={sessions} onInfo={setInfo} />}
        {v === 'xep-hang' && <LeaderboardPage userId={uid} version={version} />}
        {v === 'admin' && <AdminPage userId={uid} onToast={showToast} />}
      </main>
      {v !== 'admin' && (
        <button className="fab" onClick={() => openEditor(null, v === 'lich' ? sel : today())}>
          <svg className="ic" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>Buổi tập
        </button>
      )}
      <BottomNav view={v} />

      <Modal open={!!editor} onClose={() => setEditor(null)} labelledBy="ed-title">
        {editor && (
          <SessionEditor key={editor.key} initial={editor.initial} date={editor.date} sessions={sessions}
            onSave={handleSave} onDelete={handleDelete} onClose={() => setEditor(null)} onInfo={setInfo} />
        )}
      </Modal>
      <Modal open={!!info} onClose={() => setInfo(null)} labelledBy="info-title" className="info">
        {info && <ExerciseInfo name={info} sessions={sessions} onBack={() => setInfo(null)} />}
      </Modal>
      <Modal open={account} onClose={() => setAccount(false)} labelledBy="acc-title">
        <AccountSheet user={user} profile={profile} onClose={() => setAccount(false)}
          onSaved={(n) => { setProfile((p) => ({ ...p, display_name: n })); setVersion((x) => x + 1) }}
          onAdmin={() => { setAccount(false); window.location.hash = 'admin' }} />
      </Modal>
      <Toast toast={toast} onDone={hideToast} />
    </>
  )
}
