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
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';
import ErrorBoundary from './components/ErrorBoundary';

function AppShell() {
  const [activeTab, setActiveTab] = useState(() => {
    const path = window.location.pathname;
    if (path === '/privacy') return 'privacy';
    if (path === '/terms') return 'terms';
    return 'home';
  });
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
          <ErrorBoundary
            onReset={() => setActiveGameRoom(null)}
            onHome={() => {
              setActiveGameRoom(null);
              setActiveTab('home');
            }}
          >
            <PlayPage
              onOpenAuth={() => setShowAuth(true)}
              initialRoomCode={initialRoomCode}
              activeGameRoom={activeGameRoom}
              setActiveGameRoom={setActiveGameRoom}
            />
          </ErrorBoundary>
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
        {activeTab === 'privacy' && <PrivacyPage />}
        {activeTab === 'terms' && <TermsPage />}
      </main>

      <footer className="border-t border-white/10 py-5 px-4 text-center text-xs text-zinc-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} Campus Chess — HBTU Kanpur</span>
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                window.history.pushState({}, '', '/privacy');
                setActiveTab('privacy');
              }}
              className="hover:text-zinc-300"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => {
                window.history.pushState({}, '', '/terms');
                setActiveTab('terms');
              }}
              className="hover:text-zinc-300"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </footer>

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
