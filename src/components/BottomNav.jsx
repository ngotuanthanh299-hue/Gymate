const TABS = [
  ['lich', 'Lịch', <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>],
  ['lich-su', 'Lịch sử', <path d="M4 6h16M4 12h16M4 18h10" />],
  ['ky-luc', 'Kỷ lục', <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8" />],
  ['xep-hang', 'Xếp hạng', <path d="M4 20v-6h5v6M9.5 20V8h5v12M15 20v-9h5v9" />],
]

export default function BottomNav({ view }) {
  return (
    <nav className="tabs" aria-label="Điều hướng">
      <div>
        {TABS.map(([id, label, icon]) => (
          <a key={id} href={`#${id}`} aria-current={view === id ? 'page' : undefined}>
            <svg viewBox="0 0 24 24">{icon}</svg>
            {label}
          </a>
        ))}
      </div>
    </nav>
  )
}
