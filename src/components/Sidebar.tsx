import { useStore, getRankLabel } from '../store/useStore';

type ViewId = 'library' | 'profile' | 'weaknesses' | 'strava';

const menuItems: { id: ViewId; title: string; icon: React.ReactNode }[] = [
  {
    id: 'library',
    title: 'Bibliothek',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
      </svg>
    ),
  },
  {
    id: 'profile',
    title: 'Profil',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
  {
    id: 'weaknesses',
    title: 'Schwächen',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>
    ),
  },
  {
    id: 'strava',
    title: 'Strava',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="17 3 8.5 15 12 15 7 21 15.5 9 12 9 17 3"/>
      </svg>
    ),
  },
];

export default function Sidebar() {
  const { currentView, setView, totalXP } = useStore();
  const rank = getRankLabel(totalXP);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo" title="Bundeswehr Lernportal">
        <svg width="26" height="26" viewBox="0 0 36 36">
          <rect width="36" height="36" rx="4" fill="#d4af37"/>
          <rect x="14" y="4" width="8" height="28" rx="2" fill="#0d1a0d"/>
          <rect x="4" y="14" width="28" height="8" rx="2" fill="#0d1a0d"/>
        </svg>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`nav-item ${currentView === item.id ? 'nav-item-active' : ''}`}
            title={item.title}
          >
            {item.icon}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer" title={`${rank} · ${totalXP} XP`}>
        <div className="sidebar-xp-track">
          <div
            className="sidebar-xp-fill"
            style={{ height: `${Math.min(100, (totalXP % 1000) / 10)}%` }}
          />
        </div>
        <span className="sidebar-rank-star">★</span>
      </div>
    </aside>
  );
}
