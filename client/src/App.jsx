import { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { API_BASE_URL } from './config';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import DashboardPage from './pages/DashboardPage';
import PlayPage from './pages/PlayPage';
import BotsPage from './pages/BotsPage';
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
  const [profileUsername, setProfileUsername] = useState(null);
  const [wakingServer, setWakingServer] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setWakingServer(true), 2000);
    fetch(`${API_BASE_URL}/api/health`)
      .then(() => {
        clearTimeout(timer);
        setWakingServer(false);
      })
      .catch(() => {
        clearTimeout(timer);
      });
    return () => clearTimeout(timer);
  }, []);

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

      {wakingServer && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 text-amber-200 text-xs text-center py-2 px-4">
          Waking up HBTU Arena server... (~30s on first load)
        </div>
      )}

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
        {activeTab === 'bots' && <BotsPage />}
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
        {activeTab === 'leaderboard' && (
          <LeaderboardPage
            onSelectPlayer={(username) => {
              setProfileUsername(username);
              setActiveTab('profile');
            }}
          />
        )}
        {activeTab === 'profile' && <ProfilePage targetUsername={profileUsername} />}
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
