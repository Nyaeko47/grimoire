import {useCallback,useEffect,useRef,useState} from 'react';
import RuneGate from './components/RuneGate.jsx';
import {ActI,ActII,Bridge,ActIII,ActIV,Inspector} from './components/Acts.jsx';
import {SPRITES as S} from './assets.js';
import {useReducedMotion,useSound} from './hooks.js';

const ACTS=[['I','Identity'],['II','Alchemy'],['III','Specimens'],['IV','Summons']];

export default function App(){
  const reduced=useReducedMotion(),snd=useSound();
  const [ritual,setRitual]=useState(true),[rk,setRk]=useState(0),[insp,setInsp]=useState(null),[act,setAct]=useState(0),[toasts,setToasts]=useState([]);
  const uid=useRef(0),mainRef=useRef(null),auraRef=useRef(null),toastTimers=useRef(new Set());

  const toast=useCallback(msg=>{
    const id=++uid.current;
    setToasts(a=>[...a.slice(-2),{id,msg}]);
    const timer=setTimeout(()=>{
      toastTimers.current.delete(timer);
      setToasts(a=>a.filter(t=>t.id!==id));
    },2800);
    toastTimers.current.add(timer);
  },[]);
  const jump=n=>document.getElementById('act'+(n+1))?.scrollIntoView({behavior:reduced?'auto':'smooth'});
  const done=useCallback(()=>setRitual(false),[]);
  const replay=()=>{scrollTo(0,0);setRk(k=>k+1);setRitual(true);toast('Ritual replaying')};
  const closeInsp=useCallback(()=>setInsp(null),[]);

  // Panels reveal only once the ritual has opened, so Act I always plays its entrance in view.
  useEffect(()=>{
    if(ritual)return;
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.15});
    document.querySelectorAll('.act').forEach(section=>{
      section.querySelectorAll('.rv').forEach((el,index)=>{
        el.style.setProperty('--reveal-index',String(Math.min(index,5)));
        io.observe(el);
      });
    });
    return()=>io.disconnect();
  },[ritual]);
  useEffect(()=>{
    const sections=[...document.querySelectorAll('.act')];
    let ao;
    const observeActiveAct=()=>{
      ao?.disconnect();
      const inset=Math.round(window.innerHeight*.45);
      ao=new IntersectionObserver(entries=>{
        const active=entries.filter(entry=>entry.isIntersecting)
          .sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
        if(active)setAct(Number(active.target.id.slice(3))-1);
      },{rootMargin:`-${inset}px 0px -${inset}px 0px`,threshold:0});
      sections.forEach(section=>ao.observe(section));
    };
    observeActiveAct();
    window.addEventListener('resize',observeActiveAct);
    return()=>{
      ao?.disconnect();
      window.removeEventListener('resize',observeActiveAct);
    };
  },[]);
  useEffect(()=>()=>{toastTimers.current.forEach(clearTimeout);toastTimers.current.clear()},[]);
  useEffect(()=>{
    const aura=auraRef.current;
    if(!aura||reduced||!matchMedia('(pointer:fine)').matches)return;
    const move=e=>{
      if(e.pointerType!=='mouse')return;
      aura.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0)`;
      aura.style.opacity='.72';
    };
    const hide=()=>{aura.style.opacity='0'};
    addEventListener('pointermove',move,{passive:true});
    addEventListener('blur',hide);
    return()=>{
      removeEventListener('pointermove',move);
      removeEventListener('blur',hide);
      hide();
    };
  },[reduced]);
  useEffect(()=>{
    document.body.style.overflow=ritual?'hidden':'';
    if(mainRef.current)mainRef.current.inert=ritual;
  },[ritual]);

  return(
    <>
      <div className="world-atmosphere" aria-hidden="true"/>
      <div className="world-stars" aria-hidden="true"/>
      <div className="pointer-aura" ref={auraRef} aria-hidden="true"/>
      <header className="bar">
        <a className="brand" href="#act1" onClick={e=>{e.preventDefault();jump(0)}}>
          <img className="mark" src={S.n1} alt="" draggable="false"/><span>Nyaeko<em>The Grimoire</em></span>
        </a>
        <nav aria-label="Acts">
          {ACTS.map(([n,t],i)=><button key={n} aria-current={i===act?'true':undefined} onClick={()=>jump(i)}>{n}<span className="lbl"> {t}</span></button>)}
        </nav>
        <div className="tools">
          <button className="btn" onClick={replay}>Replay ritual</button>
          <button className="btn snd" onClick={()=>{snd.toggle();toast(snd.on?'Sound off':'Sound on')}} aria-pressed={snd.on} aria-label={snd.on?'Mute sound':'Unmute sound'}>
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8v4h3l4 3V5L6 8z"/>{snd.on?<path d="M13 7.5a3.5 3.5 0 0 1 0 5M15.5 5a7 7 0 0 1 0 10"/>:<path d="M13.5 8l4 4M17.5 8l-4 4"/>}
            </svg>
          </button>
        </div>
      </header>
      <main className={`grimoire-world${ritual?'':' grimoire-open'}`} ref={mainRef}>
        <ActI/>
        <ActII sound={snd.play}/>
        <Bridge/>
        <ActIII open={setInsp}/>
        <ActIV toast={toast} sound={snd.play}/>
      </main>
      {ritual&&<RuneGate key={rk} reduced={reduced} onDone={done} play={snd.play}/>}
      {insp&&<Inspector w={insp} onClose={closeInsp}/>}
      <div className="toasts" role="status" aria-live="polite">{toasts.map(t=><div key={t.id} className="toast">{t.msg}</div>)}</div>
    </>
  );
}
