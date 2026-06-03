import { useStore } from '../store/useStore';
import type { ModuleType } from '../store/useStore';

interface ModuleCard {
  id: ModuleType;
  title: string;
  description: string;
  icon: string;
  color: string;
  count: string;
}

const modules: ModuleCard[] = [
  {
    id: 'Dienstgrade',
    title: 'Dienstgrade',
    description: 'Lerne alle Dienstgrade der Bundeswehr: Heer, Marine, Luftwaffe und Sanitätsdienst. Erkenne Rangabzeichen auf Anhieb.',
    icon: '🎖️',
    color: '#2d4a2d',
    count: '85+ Dienstgrade',
  },
  {
    id: 'NATO-Alphabet',
    title: 'NATO-Alphabet',
    description: 'Meistere das phonetische NATO-Alphabet. Von Alpha bis Zulu – unentbehrlich für die Kommunikation im Dienst.',
    icon: '📡',
    color: '#1a2e4a',
    count: '26 Buchstaben',
  },
  {
    id: 'Allgemeinwissen',
    title: 'Allgemeinwissen',
    description: 'Teste dein Wissen über die Bundeswehr: Geschichte, Struktur, Gesetze und aktuelle Einsätze.',
    icon: '🎓',
    color: '#3a2a1a',
    count: '22+ Fragen',
  },
  {
    id: 'CAT-Test',
    title: 'CAT-Test',
    description: 'Vorbereitung auf den Computergestützten Auswahltest. Mathe, Technik, Sprache, Merkfähigkeit und räumliches Denken.',
    icon: '🧮',
    color: '#2a1a3a',
    count: '5 Kategorien',
  },
];

export default function Library() {
  const { startOnboarding, sessionHistory } = useStore();

  const getSessionCount = (module: ModuleType) =>
    sessionHistory.filter(s => s.module === module).length;

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Bibliothek</h1>
        <p className="page-subtitle">Wähle ein Lernmodul für deine nächste Übungseinheit</p>
      </div>

      <div className="module-grid">
        {modules.map(mod => {
          const sessions = getSessionCount(mod.id);
          return (
            <div key={mod.id} className="module-card" style={{ '--card-color': mod.color } as React.CSSProperties}>
              <div className="module-card-header">
                <div className="module-icon">{mod.icon}</div>
                <div className="module-sessions">
                  {sessions > 0 ? `${sessions}× geübt` : 'Neu'}
                </div>
              </div>
              <h2 className="module-title">{mod.title}</h2>
              <p className="module-desc">{mod.description}</p>
              <div className="module-footer">
                <span className="module-count">{mod.count}</span>
                <button
                  className="btn-primary"
                  onClick={() => startOnboarding(mod.id)}
                >
                  Starten →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
