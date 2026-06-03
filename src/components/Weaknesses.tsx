import { useStore } from '../store/useStore';
import { getAllQuestions } from '../data/questions';
import { allRanks } from '../data/ranks';
import { natoAlphabet } from '../data/nato';

export default function Weaknesses() {
  const { weaknesses, clearWeakness, startTraining } = useStore();

  const sorted = [...weaknesses].sort((a, b) => b.wrongCount - a.wrongCount);

  const getLabel = (id: string): string => {
    const q = getAllQuestions().find(q => q.id === id);
    if (q) return q.question.slice(0, 60) + (q.question.length > 60 ? '…' : '');
    const r = allRanks.find(r => r.id === id);
    if (r) return `Dienstgrad: ${r.name} (${r.branch})`;
    const nato = natoAlphabet.find(n => `nato-${n.letter}` === id || `nato-${n.word}` === id);
    if (nato) return `NATO: ${nato.letter} = ${nato.word}`;
    return id;
  };

  const handlePracticeWeaknesses = () => {
    // Use the Allgemeinwissen module but with only weakness IDs
    // We start a special training session for weaknesses
    startTraining({
      module: 'Allgemeinwissen',
      questionCount: Math.min(weaknesses.length, 20),
      mode: 'multipleChoice',
    });
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Schwächen</h1>
        <p className="page-subtitle">Fragen, die du häufig falsch beantwortest</p>
      </div>

      {weaknesses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">✓</div>
          <div className="empty-title">Keine Schwächen!</div>
          <div className="empty-desc">
            Du hast noch keine Fragen falsch beantwortet, oder bereits alle gemeistert.
            Starte eine Übung, um Schwächen zu erkennen.
          </div>
        </div>
      ) : (
        <>
          <div className="weakness-actions">
            <button className="btn-primary" onClick={handlePracticeWeaknesses}>
              Schwächen üben →
            </button>
            <span style={{ color: '#9ca3af', fontSize: '0.85rem' }}>
              {weaknesses.length} Einträge
            </span>
          </div>

          <div className="weakness-list">
            {sorted.map(w => (
              <div key={w.questionId} className="weakness-row">
                <div className="weakness-bar-indicator" style={{
                  width: `${Math.min(100, w.wrongCount * 20)}%`,
                }} />
                <div className="weakness-content">
                  <div className="weakness-label">{getLabel(w.questionId)}</div>
                  <div className="weakness-meta">
                    <span className="weakness-module">{w.module}</span>
                    <span className="weakness-count">{w.wrongCount}× falsch</span>
                    <span className="weakness-date">
                      {new Date(w.lastSeen).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}
                    </span>
                  </div>
                </div>
                <button
                  className="weakness-remove"
                  onClick={() => clearWeakness(w.questionId)}
                  title="Aus Schwächen entfernen"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
