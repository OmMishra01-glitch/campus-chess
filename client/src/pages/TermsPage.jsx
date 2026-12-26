export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="glass rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <span className="text-xs font-mono uppercase text-emerald-400">Legal</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">Terms of Service</h1>
          <p className="text-xs text-zinc-400 mt-1">Last updated: December 2026</p>
        </div>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">1. Fair Play & Anti-Cheating</h2>
          <p>
            All rated games, Arena/Swiss tournaments, and leaderboard matches must be played without
            external chess engines, bots, or third-party assistance. Violation of fair play rules
            may result in rating adjustments or account suspension.
          </p>
        </section>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">2. Community Conduct</h2>
          <p>
            Campus Chess is a student-first community built for HBTU Kanpur and partner colleges.
            Harassment, spam, or abusive behavior in usernames or tournament lobbies is strictly
            prohibited.
          </p>
        </section>

        <section className="space-y-2 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-base font-semibold text-white">3. Contact</h2>
          <p>
            For questions or support, contact{' '}
            <a href="mailto:ommishrahp2021@gmail.com" className="text-emerald-400 hover:underline">
              ommishrahp2021@gmail.com
            </a>.
          </p>
        </section>
      </div>
    </div>
  );
}
