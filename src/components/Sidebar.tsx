import { useStore, getRankLabel } from '../store/useStore';

const menuItems = [
  { id: 'library' as const, label: 'Bibliothek', icon: '📚' },
  { id: 'profile' as const, label: 'Profil', icon: '👤' },
  { id: 'weaknesses' as const, label: 'Schwächen', icon: '⚡' },
];

export default function Sidebar() {
  const { currentView, setView, totalXP } = useStore();
  const rank = getRankLabel(totalXP);

  return (
    <aside className="sidebar">
      {/* Logo / Brand */}
      <div className="sidebar-header">
        <div className="logo-mark">
          <svg width="36" height="36" viewBox="0 0 36 36">
            <rect width="36" height="36" rx="4" fill="#d4af37"/>
            <rect x="14" y="4" width="8" height="28" rx="2" fill="#0d1a0d"/>
            <rect x="4" y="14" width="28" height="8" rx="2" fill="#0d1a0d"/>
          </svg>
        </div>
        <div>
          <div className="brand-name">Bundeswehr</div>
          <div className="brand-sub">Lernportal</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`nav-item ${currentView === item.id ? 'nav-item-active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* XP / Rank footer */}
      <div className="sidebar-footer">
        <div className="rank-display">
          <div className="rank-star">★</div>
          <div>
            <div className="rank-label">{rank}</div>
            <div className="rank-xp">{totalXP} XP</div>
          </div>
        </div>
        <div className="xp-bar-outer">
          <div
            className="xp-bar-inner"
            style={{ width: `${Math.min(100, (totalXP % 1000) / 10)}%` }}
          />
        </div>
      </div>
    </aside>
  );
}
