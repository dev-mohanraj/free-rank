// Original orbital receiver illustration, using the active theme palette.
export function Signal() {
  return <svg aria-hidden="true" viewBox="0 0 420 190" className="hidden w-2/5 max-w-sm sm:block">
    <defs>
      <pattern id="solar" width="16" height="11" patternUnits="userSpaceOnUse">
        <rect width="16" height="11" fill="var(--accent-bg)" stroke="var(--accent)" />
      </pattern>
      <pattern id="dust" width="12" height="12" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r="1" fill="var(--text-2)" opacity=".4" />
      </pattern>
      <path id="spark" d="M0 -11Q1 -1 9 0Q1 1 0 11Q-1 1 -9 0Q-1 -1 0 -11" />
    </defs>
    <ellipse cx="221" cy="93" rx="170" ry="80" fill="url(#dust)" />
    <g fill="none" stroke="var(--accent)" transform="rotate(-14 220 100)">
      <ellipse cx="220" cy="100" rx="192" ry="41" strokeDasharray="5 5" opacity=".75" />
      <circle cx="55" cy="120" r="5" fill="var(--accent)" />
    </g>
    <g fill="var(--warning)">
      <use href="#spark" x="97" y="57" /><use href="#spark" x="344" y="124" />
      <use href="#spark" transform="translate(193 166) scale(.65)" />
    </g>
    <g transform="translate(212 103) rotate(-19)" stroke="var(--surface-0)" strokeLinejoin="round" strokeWidth="4">
      <path d="M-105 0H108" stroke="var(--text-1)" strokeWidth="9"/>
      {[-1,1].map(side => <g key={side} transform={'scale('+side+' 1)'}>
        <rect x="48" y="-21" width="84" height="48" rx="5" fill="var(--accent)" />
        <rect x="48" y="-25" width="84" height="48" rx="5" fill="url(#solar)" stroke="var(--text-0)" strokeWidth="2"/>
      </g>)}
      <path d="M-12 -26V-53H12V-26" fill="var(--text-1)"/>
      <g transform="translate(0 -54) rotate(44)">
        <path d="M-33 -6Q0 43 33 -6Z" fill="var(--accent)" />
        <ellipse cy="-6" rx="33" ry="9" fill="var(--accent-bg)" stroke="var(--text-0)" strokeWidth="2"/>
        <path d="M0 -5V-23" stroke="var(--text-0)" />
        <circle cy="-24" r="6" fill="var(--success)" />
        <path d="M-12 -35Q0 -46 12 -35M-20 -44Q0 -62 20 -44" fill="none" stroke="var(--success)" strokeLinecap="round"/>
      </g>
      <rect x="-36" y="-24" width="72" height="68" rx="16" fill="var(--accent-dim)"/>
      <rect x="-36" y="-32" width="72" height="68" rx="16" fill="var(--accent)" stroke="var(--text-0)" strokeWidth="2"/>
      <rect x="-26" y="-21" width="52" height="34" rx="12" fill="var(--surface-0)" />
      <path d="M-12 -9v8M10 -9v8" stroke="var(--success)" strokeWidth="6" strokeLinecap="round"/>
      <path d="M-19 24h20" strokeLinecap="round"/>
      <circle cx="17" cy="24" r="4" fill="var(--warning)" strokeWidth="2"/>
    </g>
  </svg>;
}
