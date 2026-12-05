import { useEffect, useRef, type CSSProperties } from "react";
import "./Strands.css";

type Props = { colors?: string[]; energy?: number; speed?: number; glass?: boolean; interactive?: boolean; clickPulse?: boolean; className?: string; style?: CSSProperties };
const DEFAULT_COLORS = ["#D97757","#C1603C","#FFB46B","#F4F0E8","#79D8E8","#527BFF","#243D91"];
const clamp = (v:number,a:number,b:number) => Math.max(a,Math.min(b,v));

/** Interactive light study with pointer lean, click pulse and a glass orb. No microphone or WebGL permission is needed. */
export default function Strands({ colors=DEFAULT_COLORS, energy=.62, speed=.8, glass=true, interactive=true, clickPulse=true, className="", style }:Props) {
  const host = useRef<HTMLDivElement>(null);
  const props = useRef({colors,energy,speed,glass,interactive,clickPulse});
  props.current = {colors,energy,speed,glass,interactive,clickPulse};

  useEffect(() => {
    const el=host.current; if(!el) return;
    const canvas=document.createElement("canvas"); canvas.className="strands-canvas"; canvas.setAttribute("aria-hidden","true"); el.appendChild(canvas);
    const ctx=canvas.getContext("2d",{alpha:true}); if(!ctx){canvas.remove();return;}
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s={w:0,h:0,dpr:1,t:0,x:0,y:0,tx:0,ty:0,pulse:0,visible:true,raf:0,last:0};
    const resize=()=>{const r=el.getBoundingClientRect();s.dpr=Math.min(window.devicePixelRatio||1,1.5);s.w=Math.max(1,Math.round(r.width*s.dpr));s.h=Math.max(1,Math.round(r.height*s.dpr));canvas.width=s.w;canvas.height=s.h;canvas.style.width="100%";canvas.style.height="100%";draw();};
    const draw=()=>{
      const p=props.current,w=s.w,h=s.h;if(!w||!h)return;
      const d=s.dpr,cx=w/2,cy=h/2,r=Math.min(w,h)*(p.glass?.39:.46),palette=p.colors.length?p.colors:DEFAULT_COLORS;
      ctx.clearRect(0,0,w,h);
      if(p.glass){
        const fill=ctx.createRadialGradient(cx-r*.3,cy-r*.42,r*.08,cx,cy,r*1.2);fill.addColorStop(0,"rgba(255,255,255,.14)");fill.addColorStop(.62,"rgba(255,255,255,.045)");fill.addColorStop(1,"rgba(255,255,255,.012)");
        ctx.save();ctx.shadowColor="rgba(217,119,87,.28)";ctx.shadowBlur=32*d;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle="rgba(244,240,232,.42)";ctx.lineWidth=1.2*d;ctx.stroke();ctx.restore();
        ctx.save();ctx.beginPath();ctx.arc(cx,cy,r-1.5*d,0,Math.PI*2);ctx.clip();
      }
      const e=clamp(p.energy,0,1),amp=r*(.1+e*.28);
      for(let i=0;i<3;i++){
        const base=cy+(i-1)*r*.12+s.y*r*.06,phase=s.t*(.65+i*.09)+i*1.65+s.x*1.2;
        const grad=ctx.createLinearGradient(cx-r,base-amp,cx+r,base+amp);
        grad.addColorStop(0,"rgba(0,0,0,0)");grad.addColorStop(.18,palette[Math.min(i,palette.length-1)]||DEFAULT_COLORS[i]);grad.addColorStop(.48,palette[Math.min(3,palette.length-1)]||"#F4F0E8");grad.addColorStop(.78,palette[Math.min(5,palette.length-1)]||"#527BFF");grad.addColorStop(1,"rgba(0,0,0,0)");
        ctx.beginPath();
        for(let j=0;j<=80;j++){const t=j/80,x=cx-r+t*r*2,env=Math.sin(Math.PI*t)**.72,y=base+Math.sin(t*Math.PI*2.4+phase)*amp*env+Math.sin(t*Math.PI*5.2-phase*.7)*amp*.22*env;if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
        ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=grad;ctx.lineWidth=(i===1?8:5)*d;ctx.shadowColor=i===1?"rgba(255,221,190,.72)":"rgba(82,123,255,.55)";ctx.shadowBlur=(12+e*22+s.pulse*12)*d;ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle="rgba(255,255,255,.62)";ctx.lineWidth=1.1*d;ctx.stroke();
      }
      if(p.glass){ctx.restore();const shine=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);shine.addColorStop(0,"rgba(255,255,255,.22)");shine.addColorStop(.25,"rgba(255,255,255,0)");shine.addColorStop(.78,"rgba(255,255,255,0)");shine.addColorStop(1,"rgba(255,255,255,.12)");ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle=shine;ctx.lineWidth=2*d;ctx.stroke();}
    };
    const tick=(now:number)=>{s.raf=0;const dt=s.last?Math.min(.05,(now-s.last)/1000):.016;s.last=now;s.x+=(s.tx-s.x)*(1-Math.exp(-dt*4));s.y+=(s.ty-s.y)*(1-Math.exp(-dt*4));s.pulse*=Math.exp(-dt*2.8);if(!reduced)s.t+=dt*props.current.speed*(1+s.pulse*1.5);draw();if(s.visible&&!document.hidden&&!reduced)s.raf=requestAnimationFrame(tick);};
    const wake=()=>{if(!s.raf&&s.visible&&!document.hidden&&!reduced){s.last=0;s.raf=requestAnimationFrame(tick);}else if(reduced)draw();};
    const move=(ev:PointerEvent)=>{if(!props.current.interactive)return;const r=el.getBoundingClientRect();s.tx=clamp((ev.clientX-r.left-r.width/2)/(r.width/2||1),-1,1);s.ty=clamp((ev.clientY-r.top-r.height/2)/(r.height/2||1),-1,1);wake();};
    const leave=()=>{s.tx=0;s.ty=0;wake();};const down=()=>{if(props.current.clickPulse){s.pulse=1;wake();}};
    const io=new IntersectionObserver(entries=>{s.visible=entries[entries.length-1]?.isIntersecting??true;if(s.visible)wake();else if(s.raf){cancelAnimationFrame(s.raf);s.raf=0;}});io.observe(el);
    const ro=new ResizeObserver(resize);ro.observe(el);el.addEventListener("pointermove",move);el.addEventListener("pointerleave",leave);el.addEventListener("pointerdown",down);
    const visibility=()=>{if(!document.hidden)wake();else if(s.raf){cancelAnimationFrame(s.raf);s.raf=0;}};document.addEventListener("visibilitychange",visibility);resize();wake();
    return()=>{if(s.raf)cancelAnimationFrame(s.raf);io.disconnect();ro.disconnect();el.removeEventListener("pointermove",move);el.removeEventListener("pointerleave",leave);el.removeEventListener("pointerdown",down);document.removeEventListener("visibilitychange",visibility);canvas.remove();};
  },[]);
  return <div ref={host} className={"strands-container "+className} style={style} aria-hidden="true"/>;
}
