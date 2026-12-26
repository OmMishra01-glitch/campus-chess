import { useEffect, useState } from 'react';
import { X, Crown, MailCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BRANCH_GROUPS, YEAR_OPTIONS } from '../constants/branches';

export default function AuthModal({ onClose }) {
  const { login, signup, verifyOtp, resendOtp } = useAuth();
  const [mode, setMode] = useState('login'); // login | signup | otp
  const [email, setEmail] = useState('aarav.cse@hbtu.ac.in');
  const [password, setPassword] = useState('campus123');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [collegeRollNo, setCollegeRollNo] = useState('');
  const [branch, setBranch] = useState('CSE');
  const [year, setYear] = useState('2');
  const [otp, setOtp] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      if (mode === 'login') {
        const res = await login(email, password);
        if (res?.requiresVerification) {
          setEmail(res.email);
          setMode('otp');
          setInfo('Please verify your campus email with the 6-digit OTP.');
          return;
        }
        onClose();
      } else if (mode === 'signup') {
        const res = await signup({ email, password, name, username, branch, year, collegeRollNo });
        if (res?.requiresVerification) {
          setEmail(res.email);
          setMode('otp');
          setResendCooldown(60);
          setInfo('6-digit OTP sent to your campus email!');
          return;
        }
        onClose();
      } else if (mode === 'otp') {
        await verifyOtp(email, otp);
        onClose();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setError('');
    setInfo('');
    try {
      await resendOtp(email);
      setResendCooldown(60);
      setInfo('Fresh 6-digit OTP sent!');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="glass w-full max-w-md rounded-2xl p-6 relative shadow-2xl max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
            {mode === 'otp' ? (
              <MailCheck className="w-5 h-5 text-emerald-400" />
            ) : (
              <Crown className="w-5 h-5 text-emerald-400" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">
              {mode === 'otp'
                ? 'Verify Campus Email'
                : mode === 'login'
                ? 'Welcome back to Campus Chess'
                : 'Join HBTU Campus Chess'}
            </h2>
            <p className="text-xs text-zinc-400">
              {mode === 'otp'
                ? `Enter the 6-digit code sent to ${email}`
                : mode === 'login'
                ? 'Sign in with your campus account'
                : 'New players start at 500 Elo'}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}
        {info && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">
            {info}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'otp' ? (
            <>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">6-Digit OTP Code</label>
                <input
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full px-3 py-3 rounded-xl bg-surface-950 border border-white/10 text-center font-mono text-2xl tracking-[0.4em] text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <button
                disabled={busy || otp.length < 6}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-colors disabled:opacity-50"
              >
                {busy ? 'Verifying...' : 'Verify & Enter Arena'}
              </button>
              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  disabled={resendCooldown > 0}
                  onClick={handleResend}
                  className="text-emerald-400 hover:underline disabled:text-zinc-500"
                >
                  {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setOtp('');
                  }}
                  className="text-zinc-400 hover:text-white"
                >
                  Change Email
                </button>
              </div>
            </>
          ) : (
            <>
              {mode === 'signup' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Full Name</label>
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Aditya Verma"
                        className="w-full px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-sm text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Username</label>
                      <input
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="aditya_chess"
                        className="w-full px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-sm text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">HBTU Roll No / Unique ID (Optional)</label>
                    <input
                      value={collegeRollNo}
                      onChange={(e) => setCollegeRollNo(e.target.value)}
                      placeholder="e.g. 230104012"
                      className="w-full px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Branch / Programme</label>
                      <select
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-sm text-white focus:border-emerald-500 focus:outline-none"
                      >
                        {BRANCH_GROUPS.map((group) => (
                          <optgroup key={group.label} label={group.label}>
                            {group.options.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Year</label>
                      <select
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-sm text-white focus:border-emerald-500 focus:outline-none"
                      >
                        {YEAR_OPTIONS.map((y) => (
                          <option key={y.value} value={y.value}>{y.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Campus Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@hbtu.ac.in"
                  className="w-full px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <button
                disabled={busy}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-colors disabled:opacity-50"
              >
                {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account (500 Elo)'}
              </button>
            </>
          )}
        </form>

        {mode !== 'otp' && (
          <div className="mt-4 text-center text-xs text-zinc-400">
            {mode === 'login' ? (
              <>
                New to HBTU Campus Chess?{' '}
                <button onClick={() => setMode('signup')} className="text-emerald-400 hover:underline font-medium">
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button onClick={() => setMode('login')} className="text-emerald-400 hover:underline font-medium">
                  Sign in
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
