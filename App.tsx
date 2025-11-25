import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { QuizGame } from './pages/QuizGame';
import { Stats } from './pages/Stats';
import { GameMode, UserStats } from './types';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [activeMode, setActiveMode] = useState<GameMode>(GameMode.NONE);
  const [stats, setStats] = useState<UserStats>({
    streak: 3,
    points: 1250,
    fallaciesIdentified: 42,
    inferencesSolved: 28
  });

  const handleScoreUpdate = (points: number) => {
    setStats(prev => ({
      ...prev,
      points: prev.points + points,
      fallaciesIdentified: activeMode === GameMode.FALLACY_DETECTIVE ? prev.fallaciesIdentified + (points > 0 ? 1 : 0) : prev.fallaciesIdentified,
      inferencesSolved: activeMode === GameMode.INFERENCE_ENGINE ? prev.inferencesSolved + (points > 0 ? 1 : 0) : prev.inferencesSolved
    }));
  };

  const renderContent = () => {
    if (activeMode !== GameMode.NONE) {
      return (
        <QuizGame 
          mode={activeMode} 
          onExit={() => setActiveMode(GameMode.NONE)}
          onScoreUpdate={handleScoreUpdate}
        />
      );
    }

    switch (activeTab) {
      case 'home':
        return <Dashboard onModeSelect={setActiveMode} stats={stats} />;
      case 'stats':
        return <Stats stats={stats} />;
      default:
        return <Dashboard onModeSelect={setActiveMode} stats={stats} />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default App;