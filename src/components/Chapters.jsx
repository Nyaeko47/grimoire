import {useEffect,useRef,useState} from 'react';
import {CHAPTERS,COMMANDS,IMG,PROFILE,STACK,WORKS} from '../data.js';

const ROMAN=['I','II','III','IV','V','VI','VII','VIII'];
const pad=n=>String(n).padStart(2,'0');
const isPh=v=>/\[[A-Z_]+\]/.test(v);
const first=s=>Array.isArray(s)?s[0]:s;
const Ext=({href,children})=>isPh(href)?<span className="ph">{href}</span>:<a href={href} target="_blank" rel="noreferrer">{children}</a>;
const Corners=()=>['tl','tr','bl','br'].map(c=>
  <svg key={c} className={'cf '+c} viewBox="0 0 24 24" aria-hidden="true"><path d="M1 23V7a6 6 0 0 1 6-6h16M6 23V11a5 5 0 0 1 5-5h12"/><circle cx="6" cy="6" r="1.3"/></svg>);
function Sigil({size=150}){
  return(<svg viewBox="-50 -50 100 100" width={size} height={size} fill="none" stroke="currentColor" strokeWidth=".4" aria-hidden="true">
    <circle r="46"/><circle r="42" strokeDasharray="1 2"/><polygon points="0,-34 29.4,17 -29.4,17"/><polygon points="0,34 29.4,-17 -29.4,-17"/><circle r="17"/></svg>);
}
const Head=({n,title})=><header className="head"><span>{CHAPTERS[n].id}</span><h2>{title}</h2></header>;
// Wide reading column plus a narrow outer margin column for plate marks and curator notes.
const Cols=({mk,note,children})=><div className="cols"><div className="main">{children}</div><aside className="marg" aria-hidden="true"><b>{mk}</b><span>{note}</span></aside></div>;
const POSES=[[IMG.nh[0],'peace sign'],[IMG.nh[1],'both hands waving'],[IMG.nh[2],'thinking']];

function Front({side,ctx}){
  const [p,setP]=useState(0);
  if(side==='l')return(
    <Cols mk="Pl. I" note="Touch the figure to change the pose.">
      <figure className="titleplate"><Corners/>
        <p className="over">The Grimoire of</p>
        <h1>{PROFILE.name}</h1>
        {/* EDIT HERE: swap in your own avatar or reference image (see IMG in data.js) */}
        <button className="sit" onClick={()=>setP((p+1)%POSES.length)} aria-label={`${PROFILE.name}, ${POSES[p][1]}. Activate to change pose.`}>
          <span className="sig"><Sigil size={230}/></span><img key={p} src={POSES[p][0]} alt=""/>
        </button>
        <figcaption>{PROFILE.role}<em>Ed. I · [YEAR]</em></figcaption>
      </figure>
    </Cols>);
  return(
    <Cols mk="Index" note="Folios are numbered by the leaf, not the chapter.">
      <Head n={0} title="Contents"/>
      {/* EDIT HERE: your philosophy */}
      <p className="dc">I build interfaces the way I would draw a ritual circle: every mark has a job, and nothing is there to look busy.</p>
      <ol className="toc">{CHAPTERS.map((c,i)=>
        <li key={c.id}><button onClick={()=>ctx.go(i)}><span>Chapter {c.id}</span><b>{c.title}</b><i className="lead"/><u>{pad(2*i+1)}</u></button></li>)}</ol>
      <dl className="colo">
        <dt>Typeset</dt><dd>Cormorant Garamond, Jost, JetBrains Mono</dd>
        <dt>Featured</dt><dd className="ph">[PROJECT_TITLE]</dd>
        <dt>Live</dt><dd><Ext href={PROFILE.live}>open site</Ext></dd>
        <dt>Repo</dt><dd><Ext href={PROFILE.repo}>view source</Ext></dd>
      </dl>
    </Cols>);
}

function Arcana({side}){
  const o=side==='l'?0:2,g=STACK.slice(o,o+2);
  return(
    <Cols mk={side==='l'?'Spec. A':'Spec. B'} note="Described by use, not scored.">
      {side==='l'&&<Head n={1} title="Arcana & Engineering"/>}
      {g.map((s,i)=><section key={s.name} className="ledger">
        <header><b>{pad(o+i+1)}</b><h3>{s.name}</h3></header><p className="note">{s.note}</p>
        <dl>{s.items.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>)}
    </Cols>);
}

function Plate({w,open}){
  const f=w.kind==='folio',n=WORKS.indexOf(w)+1;
  return(<button className={'spec '+(f?'tall':'wide')} onClick={()=>open(w)}>
    <span className="crop" style={{aspectRatio:f?w.ratio:'4 / 3'}}>
      {f?<img src={first(w.src)} alt=""/>:<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" strokeWidth=".6" aria-hidden="true"><rect x="6" y="8" width="108" height="74"/><path d="M6 20h108M16 32h50M16 40h72M16 48h38M74 50h30v24H74z"/></svg>}
    </span>
    <span className="cap"><b>Plate {pad(n)}</b>{w.title}<small>{f?'Folio':'Build'} · {w.role}</small></span>
  </button>);
}

function Works({side,ctx}){
  const list=WORKS.filter(w=>ctx.filter==='all'||w.kind===ctx.filter),part=side==='l'?list.slice(0,3):list.slice(3);
  return(
    <Cols mk={side==='l'?'Pl. A':'Pl. B'} note="Open a plate for its dossier.">
      {side==='l'&&<><Head n={2} title="Works & Folios"/>
        <div className="filt" role="group" aria-label="Filter specimens"><span>Show</span>
          {[['all','All'],['build','Builds'],['folio','Folios']].map(([k,l])=><button key={k} aria-pressed={ctx.filter===k} onClick={()=>ctx.setFilter(k)}>{l}</button>)}</div></>}
      <div className="plates">{part.map(w=><Plate key={w.id} w={w} open={ctx.open}/>)}</div>
      {!part.length&&<p className="note">Nothing further under this filter.</p>}
    </Cols>);
}

export function Inspector({w,onClose}){
  const box=useRef(null);
  useEffect(()=>{
    const prev=document.activeElement;box.current?.focus();
    const k=e=>{
      if(e.key==='Escape'){onClose();return}
      if(e.key!=='Tab')return;
      const f=[...box.current.querySelectorAll('button,a[href]')];if(!f.length)return;
      const a=f[0],z=f[f.length-1];
      if(e.shiftKey&&(document.activeElement===a||document.activeElement===box.current)){e.preventDefault();z.focus()}
      else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
    };
    document.addEventListener('keydown',k);
    return()=>{document.removeEventListener('keydown',k);prev?.focus?.()};
  },[onClose]);
  const imgs=w.kind==='folio'?[].concat(w.src):[],n=WORKS.indexOf(w)+1;
  return(
    <div className="scrim" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="insp" role="dialog" aria-modal="true" aria-labelledby="insp-t" tabIndex={-1} ref={box}>
        <div className="tray"><Corners/>
          {imgs.length?imgs.map((s,i)=><img key={i} src={s} alt={`${w.title}, image ${i+1}`}/>):<span className="ph">[SCREENSHOT_OR_DIAGRAM]</span>}
        </div>
        <div className="dos">
          <p className="kind">Dossier · Plate {pad(n)}</p>
          <h3 id="insp-t">{w.title}</h3>
          <dl className="rows">
            <dt>Kind</dt><dd>{w.kind==='folio'?'Character folio':'Build'}</dd>
            <dt>Aspect</dt><dd>{w.ratio||'n/a'}</dd>
            <dt>Role</dt><dd>{w.role}</dd>
            <dt>Notes</dt><dd>{w.blurb}</dd>
            <dt>Tags</dt><dd>{w.tags.join(' · ')}</dd>
            {w.kind==='build'&&<><dt>Live</dt><dd><Ext href={w.live}>open site</Ext></dd><dt>Repo</dt><dd><Ext href={w.repo}>view source</Ext></dd></>}
          </dl>
          <button className="btn" onClick={onClose}>Close dossier</button>
        </div>
      </div>
    </div>
  );
}

function Telegraph({ctx}){
  const [v,setV]=useState(''),out=useRef(null);
  useEffect(()=>{if(out.current)out.current.scrollTop=out.current.scrollHeight},[ctx.log.length]);
  return(<div className="tg">
    <img className="fam" src={IMG.c[ctx.fam]} alt=""/>
    <p className="lab">Spell Telegraph · No. IV</p>
    <div className="out" ref={out} role="log" aria-live="polite" tabIndex={0}>
      {ctx.log.map((e,i)=><div key={i}>{e.cmd&&<p className="cmd">$ {e.cmd}</p>}{e.lines.map((l,j)=><p key={j} className={e.ok===false?'err':''}>{l}</p>)}</div>)}
    </div>
    <form onSubmit={e=>{e.preventDefault();ctx.run(v);setV('')}}>
      <span aria-hidden="true">$</span>
      <input aria-label="Spell command" value={v} onChange={e=>setV(e.target.value)} autoComplete="off" spellCheck="false" placeholder="try: help"/>
    </form>
  </div>);
}

function Console({side,ctx}){
  const last=ctx.log[ctx.log.length-1],json=last&&last.data?JSON.stringify(last.data,null,2):'';
  return side==='l'?(
    <Cols mk="Pl. IV" note="Spells trigger real actions."><Head n={3} title="Spell Console"/><Telegraph ctx={ctx}/></Cols>
  ):(
    <Cols mk="Tape" note="Output is kept as structured data.">
      <header className="head sub"><h2>Keys</h2></header>
      <div className="keys">{COMMANDS.map(c=><button key={c.name} className="key" title={c.desc} onClick={()=>ctx.run(c.name)}>{c.name}</button>)}</div>
      <header className="head sub"><h2>Tape</h2></header>
      {json?<><pre className="tape">{json}</pre><button className="btn" onClick={()=>ctx.copy(json)}>Copy tape</button></>
        :<p className="note">Press a key to print its output here.</p>}
    </Cols>);
}

const BODY=[Front,Arcana,Works,Console];
export function Page({n,side,ctx}){
  const C=BODY[n];
  return(<><C side={side} ctx={ctx}/><footer className="folio">{ROMAN[2*n+(side==='l'?0:1)]}</footer></>);
}
