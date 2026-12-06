import {useCallback,useEffect,useRef,useState} from 'react';
// Prologue: an astrolabe seal draws itself, its rings turn against each other under a sweeping violet light,
// then it opens outward in a flash of gold and dissolves into Act I. Enter, Space, Escape or the quiet
// "Enter the grimoire" link advance at any time; otherwise it opens on its own.
const dash=(r,n,w)=>`${w} ${(2*Math.PI*r/n-w).toFixed(2)}`;
const tk=(r,n,w,sw)=>({strokeDasharray:dash(r,n,w),strokeWidth:sw});
const d=s=>({'--d':s});
export default function RuneGate({reduced,onDone,play}){
  const [open,setOpen]=useState(false),done=useRef(false),cb=useRef({}),root=useRef(null);
  cb.current={onDone,play,reduced};
  const go=useCallback(()=>{
    if(done.current)return;done.current=true;setOpen(true);
    cb.current.play?.('chime');
    setTimeout(()=>cb.current.onDone(),cb.current.reduced?150:2100);
  },[]);
  useEffect(()=>{
    root.current?.focus();
    const t=setTimeout(go,reduced?1100:6400);
    const key=e=>{if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();go()}};
    addEventListener('keydown',key);
    return()=>{clearTimeout(t);removeEventListener('keydown',key)};
  },[go,reduced]);
  return(
    <div id="rg" ref={root} tabIndex={-1} className={open?'open':''} role="dialog" aria-modal="true" aria-label="Opening ritual">
      <i className="rg-glow"/><i className="sweep"/>
      <div className="motes" aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{'--x':(i*37)%100+'%','--t':3+i%5+'s','--s':(i*.37)%4+'s'}}/>)}</div>
      <svg className="sigil" viewBox="-104 -104 208 208" aria-hidden="true">
        <defs><path id="rgt" d="M0 -66a66 66 0 1 1 0 132a66 66 0 1 1 0 -132"/></defs>
        <g className="ring"><circle className="tick" r="94" style={tk(94,72,.7,5)}/><circle className="tick" r="94" style={tk(94,12,1.4,9)}/></g>
        <circle className="dr" pathLength="1" r="99" style={d('0s')}/><circle className="dr" pathLength="1" r="89" style={d('.3s')}/>
        <g className="ring rev" style={{'--sp':'48s'}}><circle className="tick" r="82" style={tk(82,36,.6,4)}/></g>
        <circle className="dr" pathLength="1" r="76" style={d('.7s')}/>
        <g className="ring" style={{'--sp':'96s'}}><text textLength="405" lengthAdjust="spacing"><textPath href="#rgt">NYAEKO · THE GRIMOIRE · ARCANA · WORKS · FOLIOS · SUMMONS ·</textPath></text></g>
        <circle className="dr" pathLength="1" r="56" style={d('1.1s')}/>
        <g className="ring rev" style={{'--sp':'72s'}}>
          <polygon className="dr" pathLength="1" points="0,-52 45,26 -45,26" style={d('1.4s')}/>
          <polygon className="dr" pathLength="1" points="0,52 45,-26 -45,-26" style={d('1.8s')}/>
        </g>
        <line className="dr" pathLength="1" x1="-56" y1="0" x2="56" y2="0" style={d('2.2s')}/><line className="dr" pathLength="1" x1="0" y1="-56" x2="0" y2="56" style={d('2.4s')}/>
        <polygon className="core" points="0,-10 10,0 0,10 -10,0"/>
        {[0,90,180,270].map(a=><polygon key={a} className="core" transform={`rotate(${a})`} points="0,-107 3.5,-102 0,-97 -3.5,-102"/>)}
      </svg>
      <p className="rg-title">Nyaeko<em>The Grimoire</em></p>
      <button className="rg-enter" onClick={go}>Enter the grimoire</button>
      <i className="flash"/>
    </div>
  );
}
