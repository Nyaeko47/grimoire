import {useCallback,useEffect,useRef,useState} from 'react';
export function useMedia(q){
  const [m,setM]=useState(()=>matchMedia(q).matches);
  useEffect(()=>{const mq=matchMedia(q),f=()=>setM(mq.matches);mq.addEventListener('change',f);f();return()=>mq.removeEventListener('change',f)},[q]);
  return m;
}
export const useReducedMotion=()=>useMedia('(prefers-reduced-motion: reduce)');

// Synthesised UI sounds (brush, chime, stamp). Muted until the person turns sound on.
export function useSound(){
  const ctx=useRef(null),live=useRef(false),[on,setOn]=useState(false);
  const toggle=useCallback(()=>{
    const next=!live.current;live.current=next;setOn(next);
    if(next){ctx.current=ctx.current||new (window.AudioContext||window.webkitAudioContext)();ctx.current.resume?.()}
  },[]);
  const play=useCallback(kind=>{
    const c=ctx.current;if(!live.current||!c)return;const t=c.currentTime;
    const tone=(f,at,dur,vol,f2)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(f,t+at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+at+dur);
      g.gain.setValueAtTime(0,t+at);g.gain.linearRampToValueAtTime(vol,t+at+.02);g.gain.exponentialRampToValueAtTime(.0001,t+at+dur);o.connect(g);g.connect(c.destination);o.start(t+at);o.stop(t+at+dur+.05)};
    if(kind==='chime')[523.25,659.25,783.99].forEach((f,i)=>tone(f,i*.09,1.2,.06));
    else if(kind==='stamp')tone(110,0,.35,.25,38);
    else{
      const n=Math.floor(c.sampleRate*.18),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);
      for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
      const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=1800;g.gain.value=.05;
      s.connect(f);f.connect(g);g.connect(c.destination);s.start(t);
    }
  },[]);
  return {on,toggle,play};
}
