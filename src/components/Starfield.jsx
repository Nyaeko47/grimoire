import {useEffect,useRef} from 'react';
// The whole sky turns slowly about a pole below the screen, so stars and constellations
// sweep across the witch and cauldron. One still frame when reduced motion is on.
const SH=[[[0,0],[40,-20],[85,-8],[120,-40],[160,-30]],[[0,0],[30,40],[70,45],[95,10],[70,-25],[30,-20],[0,0]],[[0,0],[35,-30],[70,-5],[60,40],[100,60]],[[0,0],[45,10],[30,-35],[85,-30],[120,0],[150,-20]],[[0,0],[28,-34],[60,-48],[90,-20],[60,10],[28,-34]]];
export default function Starfield({reduced}){
  const ref=useRef(null);
  useEffect(()=>{
    const c=ref.current,x=c.getContext('2d'),d=Math.min(devicePixelRatio||1,2);
    let w,h,R,raf,ST=[],CO=[];
    const size=()=>{
      w=innerWidth;h=innerHeight;c.width=w*d;c.height=h*d;R=Math.hypot(w,h)*1.05;
      ST=Array.from({length:Math.floor(R*R/15000)},()=>{const a=Math.random()*6.283,r=Math.sqrt(Math.random())*R;return{x:Math.cos(a)*r,y:Math.sin(a)*r,s:.5+Math.random()*1.3,p:Math.random()*6}});
      CO=Array.from({length:8},(_,i)=>{const a=i*.8+Math.random()*.3,r=h*(.3+Math.random()*.8),m=i>4?-1:1;return{x:Math.cos(a)*r,y:Math.sin(a)*r,p:SH[i%5].map(q=>[q[0]*m*1.25,q[1]*1.25]),ph:Math.random()*6}});
    };
    const draw=t=>{
      x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);x.save();x.translate(w/2,h*1.05);
      if(!reduced)x.rotate(t*2.6e-5);
      x.strokeStyle='rgba(216,178,104,.07)';x.lineWidth=1;
      for(let r=.2;r<1.05;r+=.18){x.beginPath();x.arc(0,0,R*r,0,6.283);x.stroke()}
      for(let a=0;a<12;a++){x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a*.5236)*R,Math.sin(a*.5236)*R);x.stroke()}
      for(const s of ST){
        x.fillStyle=`rgba(240,232,255,${.3+.7*(.5+.5*Math.sin(t/700+s.p))})`;
        if(s.s>1.5){x.fillRect(s.x-s.s*2,s.y-.4,s.s*4,.8);x.fillRect(s.x-.4,s.y-s.s*2,.8,s.s*4)}else x.fillRect(s.x,s.y,s.s,s.s);
      }
      for(const k of CO){
        x.strokeStyle='rgba(216,178,104,.3)';x.lineWidth=1;x.beginPath();
        k.p.forEach((q,i)=>i?x.lineTo(k.x+q[0],k.y+q[1]):x.moveTo(k.x+q[0],k.y+q[1]));x.stroke();
        k.p.forEach((q,i)=>{x.fillStyle=`rgba(243,210,134,${.6+.4*Math.sin(t/500+k.ph+i)})`;x.beginPath();x.arc(k.x+q[0],k.y+q[1],2,0,6.283);x.fill()});
      }
      x.restore();
      if(!reduced){
        raf=requestAnimationFrame(draw);
      }
    };
    const onResize=()=>{size();if(reduced)draw(0)};
    size();addEventListener('resize',onResize);
    if(reduced)draw(0);else raf=requestAnimationFrame(draw);
    return()=>{cancelAnimationFrame(raf);removeEventListener('resize',onResize)};
  },[reduced]);
  return <canvas ref={ref} className="sky" aria-hidden="true"/>;
}
