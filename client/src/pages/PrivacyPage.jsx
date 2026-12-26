export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="glass rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <span className="text-xs font-mono uppercase text-emerald-400">Legal</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">Privacy Policy</h1>
          <p className="text-xs text-zinc-400 mt-1">Last updated: December 2026</p>
        </div>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">1. Information We Collect</h2>
          <p>
            Campus Chess collects only the information needed to provide real-time chess matchmaking,
            ratings, and campus leaderboards: your full name, username, campus email address (e.g.,
            <code className="text-emerald-300"> @hbtu.ac.in</code>), academic branch/programme, year,
            Elo/learning/puzzle ratings, and match history (PGN).
          </p>
        </section>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">2. How We Store & Use Data</h2>
          <p>
            Account and match data are stored securely in PostgreSQL (Supabase) and served via our
            Render backend. We do not sell, rent, or share your personal data with third-party
            advertisers.
          </p>
        </section>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">3. Account Deletion & Data Control</h2>
          <p>
            You may request permanent deletion of your Campus Chess account and associated match data
            at any time by emailing{' '}
            <a href="mailto:ommishrahp2021@gmail.com" className="text-emerald-400 hover:underline">
              ommishrahp2021@gmail.com
            </a>{' '}
            from your registered campus email address.
          </p>
        </section>
      </div>
    </div>
  );
}
