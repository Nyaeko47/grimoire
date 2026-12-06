// Four brass medallions at the book corners. Each has an engraved glyph and a thin ring with a gem that orbits it.
const GLYPH=[
  <polygon key="a" points="0,-9 8,5 -8,5"/>,
  <g key="b"><polygon points="0,-9 8,4.5 -8,4.5"/><polygon points="0,9 8,-4.5 -8,-4.5"/></g>,
  <path key="c" d="M4 -9a10 10 0 1 0 0 18a7 7 0 1 1 0 -18z"/>,
  <g key="d"><path d="M-10 0q10 -10 20 0q-10 10 -20 0z"/><circle r="3"/></g>
];
export default function Sigils(){
  return ['tl','tr','bl','br'].map((c,i)=>(
    <svg key={c} className={'med '+c} viewBox="-30 -30 60 60" aria-hidden="true">
      <defs><radialGradient id={'brs'+c} cx=".35" cy=".3"><stop offset="0" stopColor="#f3d286"/><stop offset="1" stopColor="#8c6a2a"/></radialGradient></defs>
      <circle r="23" fill={`url(#brs${c})`} stroke="#3d2c0e" strokeWidth=".8"/>
      <circle r="19" fill="none" className="eng" strokeWidth=".7"/>
      <g fill="none" className="eng" strokeWidth="1" strokeLinejoin="round">{GLYPH[i]}</g>
      <g className="orb"><circle r="25" fill="none" className="gold" strokeDasharray="1 5" strokeWidth="1"/><circle cx="25" r="2.3" className="gem"/></g>
    </svg>
  ));
}
