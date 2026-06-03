import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { OnboardingConfig } from '../store/useStore';
import type { Branch } from '../data/ranks';

const branches: Array<Branch | 'Alle'> = ['Alle', 'Heer', 'Marine', 'Luftwaffe', 'Sanitätsdienst'];

const catCategories = [
  'Rechenaufgaben',
  'Technisches Verständnis',
  'Sprachgefühl',
  'Räumliches Vorstellungsvermögen',
  'Merkfähigkeit',
];

export default function Onboarding() {
  const { currentModule, startTraining, setView } = useStore();
  const [branch, setBranch] = useState<Branch | 'Alle'>('Alle');
  const [selectedCats, setSelectedCats] = useState<string[]>(catCategories);
  const [questionCount, setQuestionCount] = useState(10);
  const [mode, setMode] = useState<'multipleChoice' | 'flashcard' | 'typing'>('multipleChoice');

  const toggleCat = (cat: string) => {
    setSelectedCats(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const handleStart = () => {
    if (!currentModule) return;
    const config: OnboardingConfig = {
      module: currentModule,
      branch: currentModule === 'Dienstgrade' ? branch : undefined,
      category: currentModule === 'CAT-Test' ? selectedCats : undefined,
      questionCount,
      mode,
    };
    startTraining(config);
  };

  if (!currentModule) return null;

  return (
    <div className="page-content">
      <div className="onboarding-card">
        <button className="back-btn" onClick={() => setView('library')}>
          ← Zurück zur Bibliothek
        </button>

        <div className="onboarding-header">
          <h1 className="page-title">{currentModule}</h1>
          <p className="page-subtitle">Konfiguriere deine Übungseinheit</p>
        </div>

        <div className="onboarding-sections">
          {/* Dienstgrade: Branch filter */}
          {currentModule === 'Dienstgrade' && (
            <div className="config-section">
              <h3 className="config-title">Teilstreitkraft</h3>
              <div className="chip-group">
                {branches.map(b => (
                  <button
                    key={b}
                    className={`chip ${branch === b ? 'chip-active' : ''}`}
                    onClick={() => setBranch(b)}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* CAT-Test: Category filter */}
          {currentModule === 'CAT-Test' && (
            <div className="config-section">
              <h3 className="config-title">Kategorien</h3>
              <div className="chip-group">
                {catCategories.map(cat => (
                  <button
                    key={cat}
                    className={`chip ${selectedCats.includes(cat) ? 'chip-active' : ''}`}
                    onClick={() => toggleCat(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {selectedCats.length === 0 && (
                <p className="config-warning">Bitte mindestens eine Kategorie auswählen.</p>
              )}
            </div>
          )}

          {/* Mode selection */}
          <div className="config-section">
            <h3 className="config-title">Übungsmodus</h3>
            <div className="mode-cards" style={{ gridTemplateColumns: currentModule === 'NATO-Alphabet' ? '1fr 1fr 1fr' : '1fr 1fr' }}>
              <button
                className={`mode-card ${mode === 'multipleChoice' ? 'mode-card-active' : ''}`}
                onClick={() => setMode('multipleChoice')}
              >
                <div className="mode-icon">📋</div>
                <div className="mode-name">Multiple Choice</div>
                <div className="mode-desc">4 Antworten</div>
              </button>
              <button
                className={`mode-card ${mode === 'flashcard' ? 'mode-card-active' : ''}`}
                onClick={() => setMode('flashcard')}
              >
                <div className="mode-icon">🃏</div>
                <div className="mode-name">Karteikarten</div>
                <div className="mode-desc">Selbst bewerten</div>
              </button>
              {currentModule === 'NATO-Alphabet' && (
                <button
                  className={`mode-card ${mode === 'typing' ? 'mode-card-active' : ''}`}
                  onClick={() => setMode('typing')}
                >
                  <div className="mode-icon">⌨️</div>
                  <div className="mode-name">Tippen</div>
                  <div className="mode-desc">Wort eintippen</div>
                </button>
              )}
            </div>
          </div>

          {/* Question count */}
          <div className="config-section">
            <h3 className="config-title">Anzahl Fragen: <span className="config-value">{questionCount}</span></h3>
            <input
              type="range"
              min={5}
              max={30}
              step={5}
              value={questionCount}
              onChange={e => setQuestionCount(Number(e.target.value))}
              className="range-input"
            />
            <div className="range-labels">
              <span>5</span><span>10</span><span>15</span><span>20</span><span>25</span><span>30</span>
            </div>
          </div>
        </div>

        <button
          className="btn-primary btn-large"
          onClick={handleStart}
          disabled={currentModule === 'CAT-Test' && selectedCats.length === 0}
        >
          Übung starten →
        </button>
      </div>
    </div>
  );
}
