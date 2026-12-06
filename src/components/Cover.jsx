import {PROFILE} from '../data.js';
// Closed codex cover: plum velvet, brass spine bands, embossed seal, fore-edge clasp.
export default function Cover({onOpen,live}){
  return(
    <button className="cvr" onClick={onOpen} tabIndex={live?0:-1} aria-label="Open the grimoire">
      <span className="bands" aria-hidden="true"><i/><i/><i/></span>
      <span className="frm" aria-hidden="true"/>
      <svg className="emblem" viewBox="-60 -60 120 120" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth=".6">
        <circle r="56"/><circle r="52" strokeDasharray="1.1 4.2" strokeWidth="3"/><circle r="46"/>
        <polygon points="0,-38 33,19 -33,19"/><polygon points="0,38 33,-19 -33,-19"/><circle r="14"/>
        <polygon points="0,-8 8,0 0,8 -8,0" fill="currentColor"/>
      </svg>
      <span className="ct">The Grimoire</span>
      <span className="who">{PROFILE.name}</span>
      <span className="prompt">Open the book</span>
      {['tl','tr','bl','br'].map(c=><i key={c} className={'tile '+c} aria-hidden="true"/>)}
      <span className="clasp" aria-hidden="true"><b/></span>
    </button>
  );
}
