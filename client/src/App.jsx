import { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import DashboardPage from './pages/DashboardPage';
import PlayPage from './pages/PlayPage';
import LearnPage from './pages/LearnPage';
import PuzzlesPage from './pages/PuzzlesPage';
import TournamentsPage from './pages/TournamentsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ProfilePage from './pages/ProfilePage';

function AppShell() {
  const [activeTab, setActiveTab] = useState('home');
  const [showAuth, setShowAuth] = useState(false);
  const [activeGameRoom, setActiveGameRoom] = useState(null);
  const [initialRoomCode, setInitialRoomCode] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const room = params.get('room');
    if (room) {
      setInitialRoomCode(room.toUpperCase());
      setActiveTab('play');
    }
  }, []);

  return (
    <div className="min-h-screen bg-surface-950 text-zinc-100 flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setShowAuth(true)}
      />

      <main className="flex-1 pb-12">
        {activeTab === 'home' && (
          <DashboardPage
            onNavigate={setActiveTab}
            onOpenAuth={() => setShowAuth(true)}
            onMatchStarted={(room) => {
              setActiveGameRoom(room);
              setActiveTab('play');
            }}
          />
        )}
        {activeTab === 'play' && (
          <PlayPage
            onOpenAuth={() => setShowAuth(true)}
            initialRoomCode={initialRoomCode}
            activeGameRoom={activeGameRoom}
            setActiveGameRoom={setActiveGameRoom}
          />
        )}
        {activeTab === 'learn' && <LearnPage />}
        {activeTab === 'puzzles' && <PuzzlesPage />}
        {activeTab === 'tournaments' && (
          <TournamentsPage
            onOpenAuth={() => setShowAuth(true)}
            onMatchStarted={(room) => {
              setActiveGameRoom(room);
              setActiveTab('play');
            }}
          />
        )}
        {activeTab === 'leaderboard' && <LeaderboardPage />}
        {activeTab === 'profile' && <ProfilePage />}
      </main>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <AppShell />
      </SocketProvider>
    </AuthProvider>
  );
}
