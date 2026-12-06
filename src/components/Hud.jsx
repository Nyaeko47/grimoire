import {useEffect,useRef,useState} from 'react';
// Marginalia bar (#tele): sits in the page flow under the book, so it never covers content.
export function Telemetry({chapter,pages,progress,state,reduced,mode}){
  const p=useRef({x:0,y:0,v:0}),[s,setS]=useState({x:0,y:0,v:0});
  useEffect(()=>{
    const m=e=>{const q=p.current;q.v=Math.min(1,q.v+Math.hypot(e.clientX-q.x,e.clientY-q.y)/500);q.x=e.clientX;q.y=e.clientY};
    addEventListener('pointermove',m);
    const i=setInterval(()=>{p.current.v*=.6;setS({...p.current})},400);
    return()=>{removeEventListener('pointermove',m);clearInterval(i)};
  },[]);
  return(
    <aside id="tele" aria-label="Session telemetry">
      <span>folio {chapter}</span><span>pp. {pages}</span><span>{state}{reduced?' · reduced':''}</span>
      {mode==='full'&&<><span className="ptr">x {Math.round(s.x)} y {Math.round(s.y)}</span><span className="ptr">H {s.v.toFixed(2)}</span></>}
      <div className="vern" role="progressbar" aria-label="Codex progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}><i style={{left:progress+'%'}}/></div>
    </aside>
  );
}
export function Toasts({items}){
  return <div className="toasts" role="status" aria-live="polite">{items.map(t=><div key={t.id} className="toast">{t.msg}</div>)}</div>;
}
