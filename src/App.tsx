import './App.css';
import { useStore } from './store/useStore';
import Sidebar from './components/Sidebar';
import Library from './components/Library';
import Onboarding from './components/Onboarding';
import Training from './components/Training';
import Results from './components/Results';
import Profile from './components/Profile';
import Weaknesses from './components/Weaknesses';
import Strava from './components/Strava';

function MainContent() {
  const { currentView } = useStore();

  switch (currentView) {
    case 'library': return <Library />;
    case 'onboarding': return <Onboarding />;
    case 'training': return <Training />;
    case 'results': return <Results />;
    case 'profile': return <Profile />;
    case 'weaknesses': return <Weaknesses />;
    case 'strava': return <Strava />;
    default: return <Library />;
  }
}

export default function App() {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-area">
        <MainContent />
      </main>
    </div>
  );
}
