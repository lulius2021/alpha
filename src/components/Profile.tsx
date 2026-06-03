import { useStore, getRankLabel } from '../store/useStore';

const rankThresholds = [
  { label: 'Rekrut', min: 0, max: 99 },
  { label: 'Schütze', min: 100, max: 299 },
  { label: 'Gefreiter', min: 300, max: 599 },
  { label: 'Obergefreiter', min: 600, max: 999 },
  { label: 'Unteroffizier', min: 1000, max: 1999 },
  { label: 'Feldwebel', min: 2000, max: 3999 },
  { label: 'Oberfeldwebel', min: 4000, max: Infinity },
];

export default function Profile() {
  const { totalXP, sessionHistory, weaknesses, resetAll } = useStore();
  const rank = getRankLabel(totalXP);
  const currentThreshold = rankThresholds.find(r => totalXP >= r.min && totalXP <= r.max)!;
  const nextThreshold = rankThresholds.find(r => r.min > totalXP);

  const progressInLevel = nextThreshold
    ? ((totalXP - currentThreshold.min) / (nextThreshold.min - currentThreshold.min)) * 100
    : 100;

  const totalSessions = sessionHistory.length;
  const totalCorrect = sessionHistory.reduce((a, s) => a + s.score, 0);
  const totalAnswered = sessionHistory.reduce((a, s) => a + s.total, 0);
  const avgScore = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const moduleStats = ['Dienstgrade', 'NATO-Alphabet', 'Allgemeinwissen', 'CAT-Test'].map(mod => {
    const modSessions = sessionHistory.filter(s => s.module === mod);
    const modCorrect = modSessions.reduce((a, s) => a + s.score, 0);
    const modTotal = modSessions.reduce((a, s) => a + s.total, 0);
    return {
      module: mod,
      sessions: modSessions.length,
      accuracy: modTotal > 0 ? Math.round((modCorrect / modTotal) * 100) : 0,
    };
  });

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Profil</h1>
      </div>

      {/* Rank card */}
      <div className="profile-rank-card">
        <div className="rank-emblem">
          <svg width="80" height="80" viewBox="0 0 80 80">
            <rect width="80" height="80" rx="8" fill="#1a2e1a"/>
            <rect x="2" y="2" width="76" height="76" rx="7" fill="none" stroke="#d4af37" stroke-width="2"/>
            <text x="40" y="52" textAnchor="middle" fontSize="40" fill="#d4af37">★</text>
          </svg>
        </div>
        <div className="rank-info">
          <div className="current-rank">{rank}</div>
          <div className="rank-xp-total">{totalXP} XP gesamt</div>
          <div className="rank-progress-label">
            {nextThreshold ? `Nächster Rang: ${nextThreshold.label} (${nextThreshold.min} XP)` : 'Höchster Rang erreicht!'}
          </div>
          <div className="rank-progress-bar-outer">
            <div className="rank-progress-bar-inner" style={{ width: `${Math.min(100, progressInLevel)}%` }} />
          </div>
        </div>
      </div>

      {/* Rank progression */}
      <div className="section">
        <h2 className="section-title">Rangprogression</h2>
        <div className="rank-ladder">
          {rankThresholds.map(r => {
            const achieved = totalXP >= r.min;
            const current = rank === r.label;
            return (
              <div key={r.label} className={`rank-step ${achieved ? 'rank-step-done' : ''} ${current ? 'rank-step-current' : ''}`}>
                <div className="rank-step-star">{achieved ? '★' : '☆'}</div>
                <div className="rank-step-name">{r.label}</div>
                <div className="rank-step-xp">{r.max === Infinity ? `${r.min}+` : `${r.min}–${r.max}`} XP</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Overall stats */}
      <div className="section">
        <h2 className="section-title">Statistiken</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-card-value">{totalSessions}</div>
            <div className="stat-card-label">Übungen</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value">{totalCorrect}</div>
            <div className="stat-card-label">Richtige Antworten</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value">{avgScore}%</div>
            <div className="stat-card-label">Durchschnitt</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value">{weaknesses.length}</div>
            <div className="stat-card-label">Schwächen</div>
          </div>
        </div>
      </div>

      {/* Module stats */}
      <div className="section">
        <h2 className="section-title">Module</h2>
        <div className="module-stats-list">
          {moduleStats.map(m => (
            <div key={m.module} className="module-stat-row">
              <div className="module-stat-name">{m.module}</div>
              <div className="module-stat-bar-outer">
                <div className="module-stat-bar-inner" style={{ width: `${m.accuracy}%` }} />
              </div>
              <div className="module-stat-pct">{m.sessions > 0 ? `${m.accuracy}%` : '-'}</div>
              <div className="module-stat-sessions">{m.sessions}×</div>
            </div>
          ))}
        </div>
      </div>

      {/* Session history */}
      {sessionHistory.length > 0 && (
        <div className="section">
          <h2 className="section-title">Letzte Sitzungen</h2>
          <div className="history-list">
            {sessionHistory.slice(0, 10).map(s => (
              <div key={s.id} className="history-row">
                <div className="history-module">{s.module}</div>
                <div className="history-score">
                  {s.score}/{s.total} ({Math.round((s.score / s.total) * 100)}%)
                </div>
                <div className="history-xp">+{s.xpEarned} XP</div>
                <div className="history-date">
                  {new Date(s.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reset */}
      <div className="section">
        <button
          className="btn-danger"
          onClick={() => {
            if (window.confirm('Alle Daten zurücksetzen? Diese Aktion kann nicht rückgängig gemacht werden.')) {
              resetAll();
            }
          }}
        >
          Profil zurücksetzen
        </button>
      </div>
    </div>
  );
}
