import { useStore, getRankLabel } from '../store/useStore';

export default function Results() {
  const { sessionHistory, totalXP, setView, startOnboarding, currentModule } = useStore();
  const latest = sessionHistory[0];

  if (!latest) {
    return (
      <div className="page-content">
        <p>Keine Ergebnisse verfügbar.</p>
        <button className="btn-primary" onClick={() => setView('library')}>Zur Bibliothek</button>
      </div>
    );
  }

  const pct = Math.round((latest.score / latest.total) * 100);
  const grade = pct >= 90 ? 'Ausgezeichnet' : pct >= 70 ? 'Gut' : pct >= 50 ? 'Ausreichend' : 'Verbesserungsbedarf';
  const gradeColor = pct >= 90 ? '#4ade80' : pct >= 70 ? '#d4af37' : pct >= 50 ? '#fb923c' : '#f87171';
  const rank = getRankLabel(totalXP);

  return (
    <div className="page-content">
      <div className="results-card">
        <h1 className="page-title" style={{ textAlign: 'center' }}>Auswertung</h1>

        {/* Big score */}
        <div className="score-circle">
          <div className="score-number" style={{ color: gradeColor }}>{pct}%</div>
          <div className="score-label">{grade}</div>
        </div>

        {/* Stats row */}
        <div className="stats-row">
          <div className="stat-box">
            <div className="stat-value" style={{ color: '#4ade80' }}>{latest.score}</div>
            <div className="stat-label">Richtig</div>
          </div>
          <div className="stat-box">
            <div className="stat-value" style={{ color: '#f87171' }}>{latest.total - latest.score}</div>
            <div className="stat-label">Falsch</div>
          </div>
          <div className="stat-box">
            <div className="stat-value" style={{ color: '#d4af37' }}>+{latest.xpEarned}</div>
            <div className="stat-label">XP verdient</div>
          </div>
        </div>

        {/* Rank info */}
        <div className="rank-info-box">
          <div className="rank-star-large">★</div>
          <div>
            <div style={{ color: '#d4af37', fontWeight: 700 }}>Dein Rang: {rank}</div>
            <div style={{ color: '#9ca3af', fontSize: '0.85rem' }}>Gesamt XP: {totalXP}</div>
          </div>
        </div>

        {/* Wrong answers */}
        {latest.wrongAnswerIds.length > 0 && (
          <div className="wrong-section">
            <h3 style={{ color: '#f87171', marginBottom: '8px' }}>
              Falsch beantwortet ({latest.wrongAnswerIds.length})
            </h3>
            <div style={{ color: '#9ca3af', fontSize: '0.85rem' }}>
              Diese Fragen wurden zu deinen Schwächen hinzugefügt.
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="results-actions">
          {currentModule && (
            <button className="btn-secondary" onClick={() => startOnboarding(currentModule)}>
              Nochmal üben
            </button>
          )}
          <button className="btn-primary" onClick={() => setView('library')}>
            Zur Bibliothek
          </button>
          <button className="btn-secondary" onClick={() => setView('weaknesses')}>
            Schwächen üben
          </button>
        </div>
      </div>
    </div>
  );
}
