const P={prev:'M10 3 5 8l5 5',next:'m6 3 5 5-5 5',replay:'M3.2 8a4.8 4.8 0 1 0 1.6-3.6M3 2.6v2.7h2.7'};
export const Icon=({n})=>(
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]}/></svg>
);
