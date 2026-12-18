import Link from "next/link";

export function HeroSection({ isIndex, count }: { isIndex: boolean; count: number }) {
  return (
    <header className="grid items-center gap-5 py-8 md:grid-cols-[1.2fr_1fr] lg:py-12">
      <div className="min-w-0">
        <p className="eyebrow flex items-center gap-2"><span className="size-2 rounded-full bg-success" />
          {count ? new Intl.NumberFormat("en").format(count) + " published listings" : "FreeRank directory"}
        </p>
        <h1 className="mt-4 text-5xl font-extrabold tracking-tighter lg:text-7xl xl:text-8xl">
          {isIndex ? <>What do you want to <span className="text-accent">make?</span></> :
            <>The state of <span className="block text-accent">free AI</span></>}
        </h1>
        <p className="mt-4 max-w-lg text-text-1 sm:text-lg">Find a free tool for your next project. Check the limits before you ditch a subscription.</p>
        <form action="/leaderboard" method="get" role="search" className="mt-5 flex max-w-lg gap-2">
          <label className="sr-only" htmlFor="directory-search">Search tools, tasks or subscriptions</label>
          <input id="directory-search" type="search" name="q" placeholder="Try video, Cursor or Qwen" maxLength={120} className="form-field flex-1" />
          <button className="button button-primary" type="submit">Search</button>
        </form>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
          <Link href="#categories">Explore categories ↓</Link>
          <Link href="/calculator">Build a free stack →</Link>
        </div>
      </div>
      <svg aria-hidden="true" viewBox="0 0 480 350" className="hidden w-full md:block" strokeLinejoin="round" strokeLinecap="round">
        <defs>
          <pattern id="stars" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1" fill="var(--accent)" opacity=".42" />
          </pattern>
          <path id="twinkle" d="M0-16Q2-2 13 0Q2 2 0 16Q-2 2-13 0Q-2-2 0-16"/>
        </defs>
        <ellipse cx="244" cy="180" rx="204" ry="154" fill="url(#stars)" />
        <g fill="none" stroke="var(--accent)" transform="rotate(-20 240 175)">
          <ellipse cx="240" cy="175" rx="238" ry="82" strokeDasharray="5 6" />
          <circle cx="451" cy="138" r="6" fill="var(--accent)"/>
        </g>
        <g transform="rotate(-7 240 176)" stroke="var(--text-0)" strokeWidth="3">
          <path d="M116 109Q116 79 145 79H326L365 105V247L332 267H144Q116 267 116 238Z" fill="var(--accent)" />
          <rect x="116" y="78" width="217" height="187" rx="26" fill="var(--accent-dim)" />
          <rect x="134" y="96" width="181" height="122" rx="20" fill="var(--surface-0)" />
          <g stroke="var(--success)" strokeWidth="10" fill="none">
            <path d="M185 138V159M264 138V159M208 177Q225 194 242 177"/>
          </g>
          <path d="M141 239h9m11 0h9m11 0h9M249 239h46" strokeWidth="6"/>
          <path d="M345 134v51m10-44v47" />
          <path d="M221 78V49" strokeWidth="5"/>
          <circle cx="221" cy="40" r="10" fill="var(--warning)" />
          <path d="M144 265H315L338 294H103Z" fill="var(--surface-2)"/>
          <path d="M103 294H338V306H103Z" fill="var(--accent)" />
          <path d="M154 279h8m13 0h8m13 0h56m12 0h8m12 0h8" strokeWidth="6"/>
        </g>
        <g transform="translate(316 42) rotate(9)" stroke="var(--text-0)" strokeWidth="3">
          <path d="M14 0H88Q102 0 102 14V50Q102 64 88 64H43L22 82V64H14Q0 64 0 50V14Q0 0 14 0Z" fill="var(--success)" />
          <path d="M25 43V36M49 43V26M73 43V16" stroke="var(--surface-0)" strokeWidth="10"/>
        </g>
        <g fill="var(--warning)"><use href="#twinkle" x="74" y="94"/><use href="#twinkle" x="415" y="243"/></g>
        <use href="#twinkle" x="58" y="225" fill="var(--success)" />
      </svg>
    </header>
  );
}
