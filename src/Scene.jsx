import {useEffect,useRef} from 'react';
import art from '../assets/scene.svg?raw';

// Low-poly witch, cauldron and cat (static SVG, animated by CSS) plus a canvas of
// bubbles that rise from the brew and pop into sparks. Bubbles are skipped when
// reduced motion is on; the SVG animations are disabled by the global media query.
export default function Scene({reduced}){
  const wrap=useRef(null),cv=useRef(null);
  useEffect(()=>{
    if(reduced)return;
    const c=cv.current,b=c?.getContext('2d');
    if(!c||!b)return;
    const d=Math.min(devicePixelRatio||1,2);
    let W,H,raf,last=0,a1=0,a2=0;const B=[],K=[],RG=[];
    const fit=()=>{W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;b.setTransform(d,0,0,d,0,0)};
    const frame=t=>{
      if(!wrap.current||!cv.current)return;
      const dt=Math.min(t-last,50);last=t;a1+=dt;a2+=dt;
      const r=wrap.current.getBoundingClientRect(),s=r.width/1200,ox=r.left+640*s,oy=r.top+300*s;
      if(a1>380){a1=0;const bk=document.querySelector('.book')?.getBoundingClientRect();
        B.push({x:ox+(Math.random()-.5)*180*s,y:oy,r:(4+Math.random()*12)*Math.max(.8,s*1.3),v:.8+Math.random()*1.1,p:Math.random()*6,
          top:bk?bk.top+bk.height*(.1+Math.random()*.8):oy-H*.4,tx:bk?bk.left+bk.width*(.08+Math.random()*.84):ox,big:1})}
      if(a2>50){a2=0;B.push({x:ox+(Math.random()-.5)*200*s,y:oy,r:1.5+Math.random()*2.5,v:.3+Math.random()*5,p:0,top:oy-(14+Math.random()*30)*s,big:0})}
      b.clearRect(0,0,W,H);
      for(let i=B.length-1;i>=0;i--){
        const q=B[i];q.y-=q.v*dt/16;q.x+=Math.sin(t/450+q.p)*.45+(q.big?(q.tx-q.x)*.005:0);
        if(q.y<q.top){B.splice(i,1);if(q.big)RG.push({x:q.x,y:q.y,r:q.r,l:1});if(q.big)for(let k=0;k<9;k++){const a=k*.7+Math.random()*.4,sp=1+Math.random()*1.6;K.push({x:q.x,y:q.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:1})}continue}
        b.fillStyle='rgba(183,148,246,.1)';b.strokeStyle='rgba(243,210,134,.6)';b.lineWidth=1.3;
        b.beginPath();b.arc(q.x,q.y,q.r,0,6.283);b.fill();b.stroke();
        b.fillStyle='rgba(255,255,255,.6)';b.beginPath();b.arc(q.x-q.r*.35,q.y-q.r*.35,q.r*.2,0,6.283);b.fill();
      }
      for(let i=K.length-1;i>=0;i--){
        const k=K[i];k.x+=k.vx;k.y+=k.vy;k.vy+=.05;k.l-=.03;
        if(k.l<=0){K.splice(i,1);continue}
        b.fillStyle=`rgba(243,210,134,${k.l})`;b.beginPath();b.arc(k.x,k.y,1.6*k.l,0,6.283);b.fill();
      }
      for(let i=RG.length-1;i>=0;i--){const g=RG[i];g.r+=1.1;g.l-=.035;if(g.l<=0){RG.splice(i,1);continue}b.strokeStyle=`rgba(243,210,134,${g.l*.7})`;b.lineWidth=1;b.beginPath();b.arc(g.x,g.y,g.r,0,6.283);b.stroke()}
      raf=requestAnimationFrame(frame);
    };
    fit();addEventListener('resize',fit);raf=requestAnimationFrame(frame);
    return()=>{cancelAnimationFrame(raf);removeEventListener('resize',fit)};
  },[reduced]);
  return(<>
    <div className="scene" ref={wrap} aria-hidden="true" dangerouslySetInnerHTML={{__html:art}}/>
    <canvas ref={cv} className="bub" aria-hidden="true"/>
  </>);
}
