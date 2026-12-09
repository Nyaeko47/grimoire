import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {SPRITES as S} from '../assets.js';
import {CONTACT,INTENTS,PROFILE,STACK,VIAL_COLORS,WORKS} from '../data.js';
import portraitJpeg from '../assets/portrait.jpeg';
import portraitJpg from '../assets/portrait.jpg';

const pad=n=>String(n).padStart(2,'0');
const isPh=v=>!v||/\[[A-Z_ :]+\]/.test(v);
const Ext=({href,children})=>isPh(href)?<span className="ph">{href||'Pending'}</span>:<a href={href} target="_blank" rel="noreferrer">{children}</a>;
// Every sprite sits in a fixed box, contained and anchored to the bottom, so switching poses never shifts layout.
const Sprite=({src,className='',alt=''})=><img className={'sprite '+className} src={src} alt={alt} draggable="false"/>;
function usePointerTilt(max=4){
  const ref=useRef(null);
  useEffect(()=>{
    const el=ref.current;
    if(!el)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let bounds;
    const measure=()=>{bounds=el.getBoundingClientRect()};
    const reset=()=>{
      el.style.setProperty('--tilt-x','0deg');
      el.style.setProperty('--tilt-y','0deg');
      el.classList.remove('tilt-live');
      bounds=null;
    };
    const move=e=>{
      if(reduced.matches||e.pointerType!=='mouse')return;
      if(!bounds)measure();
      if(!bounds.width||!bounds.height)return;
      const x=((e.clientX-bounds.left)/bounds.width-.5)*2;
      const y=((e.clientY-bounds.top)/bounds.height-.5)*2;
      el.style.setProperty('--tilt-x',`${(-y*max).toFixed(2)}deg`);
      el.style.setProperty('--tilt-y',`${(x*max).toFixed(2)}deg`);
      el.classList.add('tilt-live');
    };
    const reduceChanged=()=>{if(reduced.matches)reset()};
    el.addEventListener('pointerenter',measure);
    el.addEventListener('pointermove',move,{passive:true});
    el.addEventListener('pointerleave',reset);
    window.addEventListener('resize',measure,{passive:true});
    reduced.addEventListener('change',reduceChanged);
    return()=>{
      el.removeEventListener('pointerenter',measure);
      el.removeEventListener('pointermove',move);
      el.removeEventListener('pointerleave',reset);
      window.removeEventListener('resize',measure);
      reduced.removeEventListener('change',reduceChanged);
      reset();
    };
  },[max]);
  return ref;
}

/* ---------------------------------------------------------------- Act I */
const POSES=[[S.n1,'Hello','Hi there.'],[S.n2,'Mid-stride','Welcome in!']];
export function ActI(){
  const [p,setP]=useState(0),[arrived,setArrived]=useState(false),tilt=usePointerTilt(3.2);
  return(
    <section id="act1" className="act a1" aria-label="Act I, Identity">
      <div className="portrait-wrap">
        <button ref={tilt} className={'hero rv wipe tilt-surface'+(arrived?' arrival-done':'')} onAnimationEnd={e=>{if(e.animationName==='hero-arrive')setArrived(true)}} onClick={()=>setP((p+1)%POSES.length)} aria-label={`${PROFILE.name}, ${POSES[p][1]}. Activate to change pose.`}>
          <span className="hatch"/><span className="aura"/>
          {POSES.map((x,i)=><img key={i} className={'sprite pose'+(i===p?' on':'')} src={x[0]} alt="" draggable="false"/>)}
          <span className="tag">Pose {p+1}/{POSES.length} · {POSES[p][1]}</span>
        </button>
        <span className="bubble" key={'b'+p}>{POSES[p][2]}</span>
      </div>
      <div className="story">
        <p className="mono rv">Act I · Frontispiece</p>
        <h1 className="rv">{PROFILE.name}</h1>
        <p className="cap rv">{PROFILE.role}</p>
        {/* EDIT HERE: your philosophy */}
        <p className="cap big rv">UX over whatever, with clear structure, honest feedback and nothing added just to fill space.</p>
        <div className="hero-actions rv">
          <a className="story-link primary" href="#act3">Explore the work <span aria-hidden="true">↘</span></a>
          <a className="story-link secondary" href="#act4">Send a message</a>
        </div>
        <dl className="plates rv">
          <div><dt>Focus</dt><dd>Game · Back · Front</dd></div>
          <div><dt>Repo</dt><dd>{PROFILE.repo?<a href={PROFILE.repo} target="_blank" rel="noreferrer">Nyaeko47/grimoire</a>:<span className="ph">Not on GitHub yet</span>}</dd></div>
          <div><dt>Status</dt><dd><span className="ph">Active</span></dd></div>
        </dl>
      </div>
    </section>);
}

/* --------------------------------------------------------------- Act II */
const FLASK='M30 6h20v32l22 48c6 14-4 30-18 30H26C12 116 2 100 8 86l22-48z';
function Vial({s,i,on,pick,reg}){
  const gesture=useRef({start:null,drag:0,hover:0}),tilt=usePointerTilt(2.4);
  const rotate=(el,selected=on)=>{
    const {drag,hover}=gesture.current;
    el.style.setProperty('--rot',(selected?36:Math.max(-56,Math.min(56,drag))+hover)+'deg');
  };
  const up=e=>{
    const {start,drag}=gesture.current,hit=start!=null;
    gesture.current.start=null;gesture.current.drag=0;
    rotate(e.currentTarget);
    if(hit||Math.abs(drag)>22)pick(i);
  };
  return(
    <button ref={el=>{reg(i,el);tilt.current=el}} className={'vial tilt-surface'+(on?' on':'')} style={{'--c':VIAL_COLORS[i],'--rot':(on?36:0)+'deg'}} aria-pressed={on} aria-label={`${pad(i+1)} ${s.tag}. Pour this vial.`}
      onPointerDown={e=>{gesture.current.start=e.clientX;gesture.current.drag=0;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{
        const g=gesture.current;
        if(g.start!=null){g.drag=(e.clientX-g.start)*.5;rotate(e.currentTarget)}
        else if(e.pointerType==='mouse'){const r=e.currentTarget.getBoundingClientRect();g.hover=((e.clientX-r.left)/r.width-.5)*14;rotate(e.currentTarget)}
      }}
      onPointerLeave={e=>{gesture.current.hover=0;rotate(e.currentTarget)}} onPointerUp={up}
      onPointerCancel={e=>{gesture.current.start=null;gesture.current.drag=0;rotate(e.currentTarget)}}
      onClick={e=>{if(e.detail===0)pick(i)}}>
      <svg viewBox="0 0 80 130" aria-hidden="true">
        <defs><clipPath id={'cp'+i}><path d={FLASK}/></clipPath></defs>
        <g clipPath={`url(#cp${i})`}>
          <g className="lvl"><g className={on?'drain':''}>
            <path className="fluid" d="M-70 92q15-7 30 0t30 0t30 0t30 0t30 0t30 0t30 0V230H-70z"/>
            <path className="fluid2" d="M-70 96q15 6 30 0t30 0t30 0t30 0t30 0t30 0t30 0V230H-70z"/>
            <circle className="bub" cx="28" cy="112" r="2"/><circle className="bub b2" cx="46" cy="108" r="1.6"/><circle className="bub b3" cx="38" cy="114" r="1.2"/>
          </g></g>
        </g>
        <path className="glass" d={FLASK}/><path className="shine" d="M17 90c-3 9 0 18 6 22"/>
      </svg>
      <span className="vl"><b>{pad(i+1)}</b> · {s.tag}</span>
    </button>);
}
export function ActII({sound}){
  const [v,setV]=useState(null),[path,setPath]=useState(null);
  const bench=useRef(null),shelf=useRef(null),vessel=useRef(null),vials=useRef([]);
  const pick=i=>{
    sound('chime');
    setV(prev=>{
      if(prev===i){setPath(null);return null;}
      return i;
    });
  };
  // Route the stream clearly above the shelf's top edge before arcing into the vessel.
  useLayoutEffect(()=>{
    if(v==null){setPath(null);return;}
    let settleTimer;
    const calc=()=>{
      const bEl=bench.current,shEl=shelf.current,veEl=vessel.current,el=vials.current[v];
      if(!bEl||!shEl||!veEl||!el)return;
      const b=bEl.getBoundingClientRect(),sh=shEl.getBoundingClientRect(),ve=veEl.getBoundingClientRect();
      const svgEl=el.querySelector('svg');
      if(!svgEl)return;

      const slotLeft=sh.left-b.left+el.offsetLeft;
      const slotTop=sh.top-b.top+el.offsetTop;
      const svgW=svgEl.clientWidth||el.offsetWidth;
      const svgH=svgEl.clientHeight||(svgW*(130/80));
      const scaleX=svgW/80;
      const scaleY=svgH/130;

      // Flask spout center in SVG space (40, 4), rotated 36deg clockwise around pivot (40, 116)
      const th=36*Math.PI/180;
      const cos=Math.cos(th),sin=Math.sin(th);
      const px=40,py=116;
      const sx=40-px,sy=4-py;
      const rotX=px+(sx*cos-sy*sin);
      const rotY=py+(sx*sin+sy*cos);

      const mx=slotLeft+rotX*scaleX;
      const my=slotTop+rotY*scaleY;

      const tx=ve.left-b.left+ve.width*0.5;
      const ty=ve.top-b.top+ve.height*0.56;

      // Climb almost vertically right out of the spout before sweeping across to the vessel
      const shelfTopInBench=sh.top-b.top;
      const clearTop=Math.min(my,shelfTopInBench)-54;
      const spanX=tx-mx;

      const ctrl1x=mx+spanX*0.04;
      const ctrl1y=clearTop-12;
      const ctrl2x=mx+spanX*0.66;
      const ctrl2y=clearTop-18;

      setPath({
        tx,
        ty,
        d:`M${mx.toFixed(1)} ${my.toFixed(1)}C${ctrl1x.toFixed(1)} ${ctrl1y.toFixed(1)} ${ctrl2x.toFixed(1)} ${ctrl2y.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`
      });
    };

    calc();
    settleTimer=setTimeout(calc,580);
    addEventListener('resize',calc);
    return()=>{clearTimeout(settleTimer);removeEventListener('resize',calc);};
  },[v]);
  const col=v==null?'#3a2a5a':VIAL_COLORS[v],s=v==null?null:STACK[v];
  return(
    <section id="act2" className="act a2" aria-label="Act II, Alchemy">
      <header className="a2head rv">
        <div><p className="mono">Act II · The alchemical vials</p><h2>Arcana &amp; Engineering</h2></div>
        <Sprite src={S.n3} className="anchor"/>
      </header>
      <div className="bench rv" ref={bench} style={{'--c':col}}>
        <div className="shelf" ref={shelf}>{STACK.map((x,i)=><Vial key={x.tag} s={x} i={i} on={v===i} pick={pick} reg={(k,el)=>{vials.current[k]=el}}/>)}</div>
        <div className="vesselbox">
          <div className={'vessel'+(v!=null?' full':'')} ref={vessel} aria-hidden="true">
            <i className="liquid" style={{height:v==null?'6%':'66%'}}/>
            <svg viewBox="-50 -50 100 100" fill="none" strokeLinejoin="round"><circle r="46"/><circle r="40" strokeDasharray="1 3"/><polygon points="0,-34 29.4,17 -29.4,17"/><polygon points="0,34 29.4,-17 -29.4,-17"/><polygon points="0,-6 6,0 0,6 -6,0" className="core"/></svg>
          </div>
        </div>
        {path&&<svg className="stream" aria-hidden="true" key={"s"+v}>
          <path className="s1" d={path.d} pathLength="1"/><path className="s2" d={path.d}/>
          <circle className="ripple" cx={path.tx} cy={path.ty+4} r="8"/>
        </svg>}
        <article className={'dossier'+(s?'':' idle')} key={'d'+v} aria-live="polite" style={{'--c':col}}>
          {s?<>
            <p className="mono">Spec {pad(v+1)} / {pad(STACK.length)} · {s.tag}</p>
            <h3>{s.name}</h3><p className="note">{s.note}</p>
            <ol className="specs">{s.items.map(([k,t],j)=><li key={k}><b>{pad(j+1)}</b><div><strong>{k}</strong><span>{t}</span></div></li>)}</ol>
          </>:<>
            <p className="mono">Awaiting a vial</p><h3>Tilt one to pour.</h3>
            <p className="note">Drag a vial sideways, click it, or tab to it and press Enter. The elixir runs into the vessel and its notes appear here.</p>
          </>}
        </article>
      </div>
    </section>);
}

// Scroll bridge between Act II and III: a full-body Nyaeko walks across as you scroll.
export function Bridge(){
  return <div className="bridge" aria-hidden="true"><i/><Sprite src={S.n4}/></div>;
}

/* -------------------------------------------------------------- Act III */
function BuildArt({v}){
  const V=[
    <><rect x="14" y="40" width="132" height="34" fill="#9b5cff" opacity=".35"/><rect x="14" y="84" width="40" height="52" fill="#d8b268" opacity=".8"/><rect x="60" y="100" width="40" height="36" fill="#9b5cff" opacity=".7"/><rect x="106" y="70" width="40" height="66" fill="#d8b268" opacity=".5"/><path d="M14 152h132M14 162h92M14 172h60" stroke="#efe7f8" opacity=".35"/></>,
    <><rect x="14" y="40" width="132" height="76" fill="#9b5cff" opacity=".28"/><circle cx="80" cy="78" r="22" fill="none" stroke="#d8b268" strokeWidth="2"/><path d="M62 78h36M80 60v36" stroke="#d8b268"/><rect x="14" y="128" width="70" height="8" fill="#efe7f8" opacity=".7"/><rect x="14" y="144" width="100" height="5" fill="#efe7f8" opacity=".3"/><rect x="14" y="160" width="46" height="18" fill="#d8b268"/></>,
    <><path d="M40 70L80 110L124 66M80 110V160" stroke="#9b5cff" strokeWidth="2" fill="none"/><circle cx="40" cy="70" r="12" fill="#d8b268"/><circle cx="80" cy="110" r="16" fill="#9b5cff"/><circle cx="124" cy="66" r="10" fill="#efe7f8" opacity=".8"/><circle cx="80" cy="164" r="9" fill="#d8b268" opacity=".7"/></>
  ];
  return(
    <svg className="buildart" viewBox="0 0 160 200" aria-hidden="true">
      <rect width="160" height="200" fill="#1a1128"/><rect width="160" height="22" fill="#0b0910"/>
      <circle cx="10" cy="11" r="3" fill="#d8b268"/><circle cx="20" cy="11" r="3" fill="#9b5cff"/><circle cx="30" cy="11" r="3" fill="#efe7f8" opacity=".6"/>
      {V[v%3]}
    </svg>);
}
function Panel({w,i,open}){
  const n=pad(WORKS.indexOf(w)+1);
  const tilt=usePointerTilt(5.2);
  return(
    <button ref={tilt} className="panel project rv wipe tilt-surface" style={{'--i':i}} onClick={()=>open(w)} aria-label={`Open ${w.title} project dossier`}>
      <span className="art">
        <BuildArt v={w.variant}/>
      </span>
      <span className="cap2"><b>Plate {n} · Build</b>{w.title}<small>{w.role}</small></span>
    </button>);
}

const MODEL_DEFAULT={
  kind:'folio',
  title:'Model Default',
  role:'Programmer persona',
  blurb:'Nyaeko is my programmer persona: a quirky internet person who turns into an introvert outside her shell (her room).',
  tags:['Reference','Full body'],
  src:S.model
};
const VARIATIONS=[
  {label:'n1',src:S.n1},{label:'n2',src:S.n2},{label:'n3',src:S.n3},
  {label:'n4',src:S.n4},{label:'n5',src:S.n5},{label:'n6',src:S.n6},
  {label:'n7',src:S.n7},{label:'portrait.jpeg',src:portraitJpeg},
  {label:'portrait.jpg',src:portraitJpg},{label:'modeldefault.png',src:S.model}
];
function NyaekoFolio({open}){
  const [selected,setSelected]=useState(0);
  const touchStart=useRef(null);
  const defaultTilt=usePointerTilt(3.2),variationTilt=usePointerTilt(9);
  const variation=VARIATIONS[selected];
  const step=direction=>setSelected(index=>(index+direction+VARIATIONS.length)%VARIATIONS.length);
  return(
    <div className="folio-grid">
      <article ref={defaultTilt} className="folio-card model-default rv tilt-surface">
        <button className="folio-image" type="button" onClick={()=>open(MODEL_DEFAULT)} aria-label="Open the full-body Model Default image">
          <img className="sprite" src={S.model} alt="Nyaeko, full-body default character model" draggable="false"/>
        </button>
        <div className="folio-copy">
          <h3>Model Default</h3>
          <p>Nyaeko is my programmer persona: a quirky internet person who turns into an introvert outside her shell (her room).</p>
          <p className="folio-detail">Base standing reference used to check proportions and outfit consistency.</p>
        </div>
      </article>
      <article className="folio-card variations rv">
        <div ref={variationTilt} className="variation-stage" role="group" aria-label="Model variation preview" tabIndex={0}
          onKeyDown={e=>{
            if(e.key==='ArrowRight'){e.preventDefault();step(1)}
            if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}
          }}
          onPointerDown={e=>{if(e.pointerType==='touch'&&!e.target.closest('button'))touchStart.current=e.clientX}}
          onPointerUp={e=>{
            if(touchStart.current==null)return;
            const delta=e.clientX-touchStart.current;
            touchStart.current=null;
            if(Math.abs(delta)>48)step(delta<0?1:-1);
          }}
          onPointerCancel={()=>{touchStart.current=null}}>
          <img key={variation.label} className="variation-art" src={variation.src} alt={`Nyaeko sprite ${variation.label}`} draggable="false"/>
          <button className="variation-arrow previous" type="button" onClick={()=>step(-1)} aria-label="Show previous Nyaeko sprite">‹</button>
          <button className="variation-arrow next" type="button" onClick={()=>step(1)} aria-label="Show next Nyaeko sprite">›</button>
          <span className="variation-name" aria-live="polite">{variation.label}</span>
        </div>
        <div className="folio-copy variation-copy">
          <h3>Model Variations</h3>
          <div className="variation-thumbs" role="group" aria-label="Choose a Nyaeko sprite">
            {VARIATIONS.map((item,index)=>
              <button key={item.label} type="button" aria-label={`Show ${item.label}`} aria-pressed={selected===index} onClick={()=>setSelected(index)}>
                <img src={item.src} alt="" draggable="false"/>
                <span>{item.label==='modeldefault.png'?'default':item.label==='portrait.jpeg'?'portrait A':item.label==='portrait.jpg'?'portrait B':item.label.replace(/\.(jpeg|jpg|png)$/,'')}</span>
              </button>)}
          </div>
          <div className="variation-notes">
            <p><b>Folio anchor</b> Anchor pose used for specimen cards and the bench header.</p>
            <p><b>Craft study</b> Focused pose used for the technical specimens view.</p>
          </div>
        </div>
      </article>
    </div>);
}

export function ActIII({open}){
  return(
    <section id="act3" className="act a3" aria-label="Act III, Specimens">
      <svg className="pillars" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <g fill="#1a1128" stroke="rgba(212,175,55,.25)">
          <polygon points="60,220 74,60 92,40 118,70 130,220"/><polygon points="250,220 262,100 292,84 300,220"/><polygon points="470,220 480,30 508,16 540,52 548,220"/>
          <polygon points="700,220 712,120 742,96 764,150 770,220"/><polygon points="930,220 944,50 972,30 1000,64 1012,220"/><polygon points="1110,220 1122,110 1150,92 1164,220"/>
        </g>
        <g stroke="rgba(212,175,55,.35)" fill="none"><path d="M96 46l10 40-14 40M480 40l16 50-12 40M944 60l12 44-14 40"/></g>
      </svg>
      <header className="rv"><p className="mono">Act III · Specimen plates</p><h2>The Shattered Pillars</h2></header>
      <div className="project-grid">{WORKS.filter(w=>w.kind==='build').map((w,i)=><Panel key={w.id} w={w} i={i} open={open}/>)}</div>
      <NyaekoFolio open={open}/>
    </section>);
}

export function Inspector({w,onClose}){
  const box=useRef(null),closeTimer=useRef(null),closing=useRef(false),[isClosing,setIsClosing]=useState(false),f=w.kind==='folio',index=WORKS.indexOf(w),n=pad(index+1);
  const dismiss=useCallback(()=>{
    if(closing.current)return;
    closing.current=true;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){onClose();return}
    setIsClosing(true);
    closeTimer.current=setTimeout(onClose,180);
  },[onClose]);
  useEffect(()=>{
    const prev=document.activeElement,bodyOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    box.current?.focus();
    const k=e=>{
      if(e.key==='Escape'){dismiss();return}
      if(e.key!=='Tab')return;
      const q=[...box.current.querySelectorAll('button:not(:disabled),a[href]')];if(!q.length)return;
      const a=q[0],z=q[q.length-1];
      if(e.shiftKey&&(document.activeElement===a||document.activeElement===box.current)){e.preventDefault();z.focus()}
      else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
    };
    document.addEventListener('keydown',k);
    return()=>{document.removeEventListener('keydown',k);clearTimeout(closeTimer.current);document.body.style.overflow=bodyOverflow;prev?.focus?.()};
  },[dismiss]);
  return(
    <div className={'scrim'+(isClosing?' closing':'')} onClick={e=>e.target===e.currentTarget&&dismiss()}>
      <div className="insp" role="dialog" aria-modal="true" aria-labelledby="insp-t" tabIndex={-1} ref={box}>
        <div className="tray">
          {f?<Sprite src={w.src||S.model} className="big" alt="Full-body Nyaeko character model"/>:<div className="buildbox"><BuildArt v={w.variant}/></div>}
        </div>
        <div className="dos">
          <p className="kind">{f?'Nyaeko folio':`Dossier · Plate ${n}`}</p>
          <h3 id="insp-t">{w.title}</h3>
          <dl className="rows">
            <dt>Kind</dt><dd>{f?'Character folio':'Build'}</dd>
            <dt>Role</dt><dd>{w.role}</dd>
            <dt>Notes</dt><dd>{w.blurb}</dd>
            <dt>Tags</dt><dd>{w.tags.join(' · ')}</dd>
            {!f&&<><dt>Live</dt><dd><Ext href={w.live}>open site</Ext></dd><dt>Repo</dt><dd><Ext href={w.repo}>view source</Ext></dd></>}
          </dl>
          <button className="btn" onClick={dismiss}>Close dossier</button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- Act IV */
const GLYPH=[<polygon key="a" points="0,-9 8,5 -8,5"/>,<g key="b"><circle cx="-4" r="6"/><circle cx="4" r="6"/></g>,<path key="c" d="M-9 0q9-10 18 0q-9 10-18 0z"/>];
export function ActIV({toast,sound}){
  const [it,setIt]=useState(0),[stamp,setStamp]=useState(false),[sealed,setSealed]=useState(false),[peek,setPeek]=useState(false);
  const submit=async e=>{
    e.preventDefault();if(sealed||stamp)return;
    const f=e.currentTarget,url=f.getAttribute('action');
    setStamp(true);sound('stamp');
    let ok=true,msg='Sealed and sent. I will reply soon.';
    if(/[\[\]]/.test(url)){await new Promise(r=>setTimeout(r,700));msg='Sealed (demo). Add your Formspree ID to deliver messages.'}
    else{try{const r=await fetch(url,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});ok=r.ok;if(!ok)msg='The seal cracked. Try again or use a channel below.'}catch{ok=false;msg='No connection. Try again or use a channel below.'}}
    setStamp(false);if(ok){setSealed(true);f.reset()}toast(msg);
  };
  const copy=async v=>{try{await navigator.clipboard.writeText(v);toast('Copied '+v)}catch{toast('Copy is unavailable here')}};
  const CH=[['Email',CONTACT.email],['GitHub',CONTACT.github],['Elsewhere',CONTACT.social]],shown=sealed||peek;
  return(
    <section id="act4" className="act a4" aria-label="Act IV, Summons">
      <header className="rv"><p className="mono">Act IV · The wax-sealed summons</p><h2>Send word</h2></header>
      <div className="summons">
        <form className="letter rv wipe" action="https://formspree.io/f/[YOUR_FORMSPREE_ID]" method="POST" onSubmit={submit}>
          {/* EDIT HERE: replace [YOUR_FORMSPREE_ID] with your Formspree form ID. Until then the seal runs in demo mode. */}
          <p className="mono">To: {PROFILE.name} · Re: {INTENTS[it].name}</p>
          <p className="body">{INTENTS[it].line}</p>
          <div className="intents" role="radiogroup" aria-label="Inquiry intent">
            {INTENTS.map((x,i)=><button type="button" key={x.id} role="radio" aria-checked={it===i} className={it===i?'on':''} onClick={()=>setIt(i)}>
              <svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">{GLYPH[i]}</svg>{x.name}</button>)}
          </div>
          <input type="hidden" name="intent" value={INTENTS[it].name}/><input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hp"/>
          <div className="fields">
            <label>Name<input name="name" required autoComplete="name" placeholder="Your name"/></label>
            <label>Email<input name="email" type="email" required autoComplete="email" placeholder="you@example.com"/></label>
            <label className="wide">Message<textarea name="message" required rows="4" placeholder="What are we making?"/></label>
          </div>
          <div className="sealrow">
            <div>
              <button type="button" className="ghost" onClick={()=>setPeek(p=>!p)} aria-expanded={shown}>{shown?'Hide channels':'Just show me the channels'}</button>
              {shown&&              <ul className="channels">{CH.map(([k,v])=><li key={k}><b>{k}</b><a className="ph" href={k==='Email'?`mailto:${v}`:v} target={k==='Email'?undefined:'_blank'} rel={k==='Email'?undefined:'noreferrer'}>{v}</a><button type="button" className="btn" onClick={()=>copy(v)}>Copy</button></li>)}</ul>}
            </div>
            <button type="submit" className={'seal'+(stamp?' stamp':'')+(sealed?' done':'')} disabled={sealed||stamp} aria-busy={stamp} aria-label={sealed?'Sealed':stamp?'Sending':'Press the wax seal to send'}>
              <svg viewBox="-50 -50 100 100" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle r="34"/><polygon points="0,-24 21,12 -21,12"/><polygon points="0,24 21,-12 -21,-12"/></svg>
              <span>{sealed?'Sealed':stamp?'Sending':'Press'}</span>
            </button>
          </div>
        </form>
        <aside className="side rv">
          <p className="statusstamp">{CONTACT.status}</p>
          <p className="colo">Typeset in Cormorant Garamond, Jost and JetBrains Mono. Ed. I · {CONTACT.year}</p>
          <Sprite src={S.n7} className={'anchor7'+(sealed?' hop':'')}/>
        </aside>
      </div>
    </section>);
}
