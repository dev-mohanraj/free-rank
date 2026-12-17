export function HeroSection({ isIndex }: { isIndex: boolean }) {
  return (
    <header className="grid items-center gap-6 py-10 lg:grid-cols-2 lg:gap-12 lg:py-16">
      <h1 className="text-5xl font-bold tracking-tighter sm:text-7xl xl:text-8xl">
        {isIndex ? <>What do you want to <span className="text-accent">make?</span></> :
          <>The state of <span className="block text-accent">free AI</span></>}
      </h1>
      <div className="space-y-5">
        <p className="text-lg text-text-1">Find a tool for your next project. Compare how it runs and what you need to check before you switch.</p>
        <form action="/leaderboard" method="get" role="search" className="flex gap-2">
          <label className="sr-only" htmlFor="directory-search">Search tools, tasks or subscriptions</label>
          <input id="directory-search" type="search" name="q" placeholder="Try video, Cursor or Qwen" maxLength={120}
            className="min-w-0 flex-1 rounded-lg border border-border-1 bg-surface-1 px-3 text-base focus-visible:outline-accent" />
          <button className="button button-primary" type="submit">Search</button>
        </form>
      </div>
    </header>
  );
}
