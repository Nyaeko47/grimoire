import {useEffect,useRef} from 'react';
// Gold stardust follows the mouse and clicks release a small burst. Off with reduced motion.
export default function Sparkles({reduced}){
  const ref=useRef(null);
  useEffect(()=>{
    if(reduced)return;
    const c=ref.current,x=c.getContext('2d'),d=Math.min(devicePixelRatio||1,2);
    let w,h,raf,last=0;const P=[];
    const fit=()=>{w=innerWidth;h=innerHeight;c.width=w*d;c.height=h*d;x.setTransform(d,0,0,d,0,0)};
    const add=(px,py,n,sp)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,s=Math.random()*sp;P.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s-.2,l:1,z:1+Math.random()*2.2})}};
    const move=e=>{if(e.pointerType!=='mouse')return;const t=performance.now();if(t-last>28){last=t;add(e.clientX,e.clientY,1,.5)}};
    const down=e=>add(e.clientX,e.clientY,16,3.2);
    const loop=()=>{
      x.clearRect(0,0,w,h);
      for(let i=P.length-1;i>=0;i--){
        const p=P[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.03;p.l-=.022;
        if(p.l<=0){P.splice(i,1);continue}
        x.fillStyle=`rgba(243,210,134,${p.l})`;x.beginPath();
        x.moveTo(p.x,p.y-p.z*1.8);x.lineTo(p.x+p.z*.5,p.y);x.lineTo(p.x,p.y+p.z*1.8);x.lineTo(p.x-p.z*.5,p.y);x.closePath();x.fill();
      }
      raf=requestAnimationFrame(loop);
    };
    fit();addEventListener('resize',fit);addEventListener('pointermove',move);addEventListener('pointerdown',down);raf=requestAnimationFrame(loop);
    return()=>{cancelAnimationFrame(raf);removeEventListener('resize',fit);removeEventListener('pointermove',move);removeEventListener('pointerdown',down)};
  },[reduced]);
  return reduced?null:<canvas ref={ref} className="spark" aria-hidden="true"/>;
}
