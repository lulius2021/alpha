import { useState, useEffect, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { getRanksByBranch, type Rank } from '../data/ranks';
import { natoAlphabet } from '../data/nato';
import { getAllQuestions, getQuestionsByCategory, type Question } from '../data/questions';
import type { Branch } from '../data/ranks';

interface TrainingItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  svgBadge?: string;
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildItems(config: NonNullable<ReturnType<typeof useStore.getState>['currentSessionConfig']>): TrainingItem[] {
  const count = config.questionCount ?? 10;

  if (config.module === 'Dienstgrade') {
    const ranks = getRanksByBranch((config.branch as Branch | 'Alle') ?? 'Alle');
    const shuffled = shuffleArray(ranks).slice(0, count);
    return shuffled.map((rank: Rank) => {
      const wrongOptions = shuffleArray(ranks.filter(r => r.id !== rank.id))
        .slice(0, 3)
        .map(r => r.name);
      const options = shuffleArray([rank.name, ...wrongOptions]);
      return {
        id: rank.id,
        question: `Welcher Dienstgrad ist auf dem Abzeichen dargestellt?`,
        options,
        correctIndex: options.indexOf(rank.name),
        svgBadge: rank.svgBadge,
        explanation: `${rank.name} (${rank.branch}, ${rank.payGrade})`,
      };
    });
  }

  if (config.module === 'NATO-Alphabet') {
    const shuffled = shuffleArray(natoAlphabet).slice(0, count);
    return shuffled.map(entry => {
      const isLetterQuestion = Math.random() > 0.5;
      if (isLetterQuestion) {
        const wrongOptions = shuffleArray(natoAlphabet.filter(e => e.letter !== entry.letter))
          .slice(0, 3)
          .map(e => e.word);
        const options = shuffleArray([entry.word, ...wrongOptions]);
        return {
          id: `nato-${entry.letter}`,
          question: `Was ist das NATO-Wort für den Buchstaben "${entry.letter}"?`,
          options,
          correctIndex: options.indexOf(entry.word),
          explanation: `${entry.letter} = ${entry.word} (${entry.pronunciation})`,
        };
      } else {
        const wrongOptions = shuffleArray(natoAlphabet.filter(e => e.word !== entry.word))
          .slice(0, 3)
          .map(e => e.letter);
        const options = shuffleArray([entry.letter, ...wrongOptions]);
        return {
          id: `nato-${entry.word}`,
          question: `Für welchen Buchstaben steht "${entry.word}"?`,
          options,
          correctIndex: options.indexOf(entry.letter),
          explanation: `${entry.word} steht für den Buchstaben ${entry.letter}`,
        };
      }
    });
  }

  if (config.module === 'Allgemeinwissen') {
    const questions = getAllQuestions().filter(q => q.category === 'Allgemeinwissen');
    return shuffleArray(questions).slice(0, count).map((q: Question) => ({
      id: q.id,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    }));
  }

  if (config.module === 'CAT-Test') {
    const cats = config.category ?? [];
    let questions: Question[] = [];
    cats.forEach(cat => {
      const catQs = getQuestionsByCategory(cat as Question['category']);
      questions = [...questions, ...catQs];
    });
    return shuffleArray(questions).slice(0, count).map((q: Question) => ({
      id: q.id,
      question: `[${q.category}] ${q.question}`,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    }));
  }

  return [];
}

export default function Training() {
  const { currentSessionConfig, finishSession, addWeakness, setView } = useStore();
  const [items, setItems] = useState<TrainingItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(false); // for flashcard mode

  useEffect(() => {
    if (currentSessionConfig) {
      setItems(buildItems(currentSessionConfig));
    }
  }, [currentSessionConfig]);

  const isFlashcard = currentSessionConfig?.mode === 'flashcard';
  const current = items[currentIndex];
  const progress = items.length > 0 ? ((currentIndex) / items.length) * 100 : 0;

  const handleAnswer = useCallback((optionIndex: number) => {
    if (showFeedback) return;
    setSelectedOption(optionIndex);
    setShowFeedback(true);

    const isCorrect = optionIndex === current.correctIndex;
    if (isCorrect) {
      setCorrectCount(c => c + 1);
    } else {
      setWrongIds(prev => [...prev, current.id]);
      if (currentSessionConfig) {
        addWeakness(current.id, currentSessionConfig.module);
      }
    }
  }, [showFeedback, current, currentSessionConfig, addWeakness]);

  const handleNext = useCallback(() => {
    setShowFeedback(false);
    setSelectedOption(null);
    setFlipped(false);

    if (currentIndex + 1 >= items.length) {
      const xpEarned = correctCount * 5;
      finishSession({
        module: currentSessionConfig!.module,
        score: correctCount,
        total: items.length,
        xpEarned,
        wrongAnswerIds: wrongIds,
      });
    } else {
      setCurrentIndex(i => i + 1);
    }
  }, [currentIndex, items.length, correctCount, wrongIds, currentSessionConfig, finishSession]);

  const handleFlashcardSelf = (knew: boolean) => {
    if (knew) {
      setCorrectCount(c => c + 1);
    } else {
      setWrongIds(prev => [...prev, current.id]);
      if (currentSessionConfig) {
        addWeakness(current.id, currentSessionConfig.module);
      }
    }
    handleNext();
  };

  if (!items.length || !current) {
    return (
      <div className="page-content" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#d4af37' }}>Lade Übung...</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      {/* Header */}
      <div className="training-header">
        <button className="back-btn" onClick={() => setView('library')}>✕ Abbrechen</button>
        <div className="training-progress-info">
          <span>{currentIndex + 1} / {items.length}</span>
          <span style={{ color: '#4ade80' }}>✓ {correctCount}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar-outer">
        <div className="progress-bar-inner" style={{ width: `${progress}%` }} />
      </div>

      {/* Question card */}
      <div className="question-card">
        {/* Rank badge if present */}
        {current.svgBadge && (
          <div className="rank-badge-container">
            <div dangerouslySetInnerHTML={{ __html: current.svgBadge }} />
          </div>
        )}

        <div className="question-text">{current.question}</div>

        {isFlashcard ? (
          <div className="flashcard-area">
            {!flipped ? (
              <button className="btn-primary btn-large" onClick={() => setFlipped(true)}>
                Antwort aufdecken
              </button>
            ) : (
              <div>
                <div className="flashcard-answer">
                  {current.options[current.correctIndex]}
                </div>
                {current.explanation && (
                  <div className="explanation-box">{current.explanation}</div>
                )}
                <div className="flashcard-buttons">
                  <button className="btn-wrong" onClick={() => handleFlashcardSelf(false)}>
                    ✕ Nicht gewusst
                  </button>
                  <button className="btn-correct" onClick={() => handleFlashcardSelf(true)}>
                    ✓ Gewusst
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="options-grid">
            {current.options.map((option, idx) => {
              let className = 'option-btn';
              if (showFeedback) {
                if (idx === current.correctIndex) className += ' option-correct';
                else if (idx === selectedOption) className += ' option-wrong';
              } else if (selectedOption === idx) {
                className += ' option-selected';
              }
              return (
                <button
                  key={idx}
                  className={className}
                  onClick={() => handleAnswer(idx)}
                  disabled={showFeedback}
                >
                  <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                  {option}
                </button>
              );
            })}
          </div>
        )}

        {showFeedback && !isFlashcard && (
          <div className={`feedback-box ${selectedOption === current.correctIndex ? 'feedback-correct' : 'feedback-wrong'}`}>
            <div className="feedback-title">
              {selectedOption === current.correctIndex ? '✓ Richtig!' : '✗ Falsch!'}
            </div>
            {current.explanation && <div className="feedback-text">{current.explanation}</div>}
            <button className="btn-primary" onClick={handleNext} style={{ marginTop: '12px' }}>
              {currentIndex + 1 >= items.length ? 'Ergebnis anzeigen →' : 'Weiter →'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
