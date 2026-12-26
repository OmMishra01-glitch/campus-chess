import { useEffect, useState } from 'react';
import { Crown, Home, Swords, Bot, BookOpen, Puzzle, Trophy, BarChart3, User, LogOut, LogIn, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function Navbar({ activeTab, setActiveTab, onOpenAuth }) {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'play', label: 'Play', icon: Swords },
    { id: 'bots', label: 'Bots', icon: Bot },
    { id: 'learn', label: 'Learn', icon: BookOpen },
    { id: 'puzzles', label: 'Puzzles', icon: Puzzle },
    { id: 'tournaments', label: 'Arena', icon: Trophy },
    { id: 'leaderboard', label: 'Leaderboard', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-40 glass border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <button
          onClick={() => setActiveTab('play')}
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <Crown className="w-5 h-5 text-white" />
          </div>
          <div className="text-left">
            <div className="font-bold tracking-tight text-white leading-none flex items-center gap-1.5">
              Campus Chess
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                HBTU
              </span>
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5 flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-400' : 'bg-rose-400'}`} />
              {connected ? 'Live Server' : 'Connecting...'}
            </div>
          </div>
        </button>

        <nav className="hidden md:flex items-center gap-1 bg-surface-950/60 p-1 rounded-xl border border-white/5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-surface-800 text-white shadow-sm border border-white/10'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {installPrompt && (
            <button
              onClick={async () => {
                installPrompt.prompt();
                await installPrompt.userChoice;
                setInstallPrompt(null);
              }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25"
            >
              <Download className="w-3.5 h-3.5" />
              Install App
            </button>
          )}
          {user ? (
            <>
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl border transition-all ${
                  activeTab === 'profile'
                    ? 'bg-surface-800 border-emerald-500/40 text-white'
                    : 'bg-surface-900/80 border-white/10 text-zinc-200 hover:border-white/20'
                }`}
              >
                <User className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-medium hidden sm:inline">{user.username}</span>
                <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                  {user.elo}
                </span>
              </button>
              <button
                onClick={logout}
                title="Sign out"
                className="p-2 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-colors shadow-lg shadow-emerald-500/20"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Mobile Bottom-style Nav */}
      <div className="md:hidden flex items-center justify-around border-t border-white/5 py-1.5 px-2 bg-surface-950/80">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[11px] font-medium ${
                active ? 'text-emerald-400' : 'text-zinc-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
