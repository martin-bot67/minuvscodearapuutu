// The hooded figure: one ray per character cell, marched into a small 3D model of a hood and cloak.
{
const cv=document.getElementById('fig'),g=cv.getContext('2d');
const still=matchMedia('(prefers-reduced-motion: reduce)');
const RAMP=".:-=+ox*X#%&@",INK='#140705';
const TONE=['#4a150a','#7a200e','#b53113','#ff4a1c','#ff8a66','#ffd0bf','#ffffff'];
const WORD='anon';
const {sin,cos,sqrt,max,min,abs,floor,hypot}=Math;
const mix=(a,b,k)=>a+(b-a)*k,cl=v=>v<0?0:v>1?1:v;
const hash=(a,b)=>{const n=sin(a*127.1+b*311.7)*43758.5453;return n-floor(n)};
let W,H,cols,rows,cw,ch,scale,ox,oy,yaw=-.35,pitch=0,ty=-.35,tp=0,seen=true,last=0,lastMove=-1e9,raf=0;

function fit(){
 const d=min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;
 const small=W<=760;cw=small?6:max(7,W/190);ch=cw*1.55;
 cols=Math.ceil(W/cw);rows=Math.ceil(H/ch);
 cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
 g.font=`700 ${ch*.92}px Menlo,Consolas,"DejaVu Sans Mono",monospace`;g.textBaseline='middle';g.textAlign='center';
 // model units to pixels, and where the middle of the head sits
 scale=small?min(W*.43,H*.235):min(W*.235,H*.4);
 ox=small?W*.52:W*.765;oy=small?H*.66:H*.43;
}
const ell=(x,y,z,a,b,c)=>{const k=hypot(x/a,y/b,z/c);return (k-1)*min(a,b,c)};
const smin=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1-h)};
let sway=0,mat=0;
function map(x,y,z){                                  // y points up, z toward the viewer
 const hood=ell(x,y-.02-.12*max(0,-z),z+.1,.66,.84,.74);
 const mouth=ell(x,y+.1,z-.72,.44,.6,.62);            // the opening cut from the hood
 let d=max(hood,-mouth);
 const r=hypot(x*.72,z),fold=.035*sin(Math.atan2(z,x)*9+y*2+sway);
 const t=cl((-y-.55)/1.5),cloak=max((r-mix(.42,1,sqrt(t))-fold)*.7,y+.5);
 d=smin(d,cloak,.22);
 const face=ell(x,y+.06,z+.06,.5,.66,.52);
 mat=face<d?1:0;return min(d,face);
}
function draw(now){
 const t=now/1000;sway=sin(t*.7)*.5;
 if(now-lastMove>3500){ty=sin(t*.45)*.55;tp=sin(t*.31)*.12}
 yaw+=(ty-yaw)*.09;pitch+=(tp-pitch)*.09;
 const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),breath=sin(t*1.3)*.012;
 g.clearRect(0,0,W,H);
 const out=TONE.map(()=>[]),back=[];g.fillStyle=INK;
 for(let j=0;j<rows;j++){
  const py=j*ch+ch/2,v=-(py-oy)/scale+breath;let run=-1;
  for(let i=0;i<=cols;i++){
   const px=i*cw+cw/2,u=(px-ox)/scale;let hit=false,x,y,z,m;
   if(i<cols&&abs(u)<1.75&&v<1.05){
    // rotate the ray into the model, then march
    const dx=-sy*cp,dy=-sp,dz=-cy*cp;
    let qx=u*cy-v*sy*sp-dx*2.2,qy=v*cp-dy*2.2,qz=-u*sy-v*cy*sp-dz*2.2;
    for(let s=0,k=0;s<34&&k<4.4;s++){x=qx+dx*k;y=qy+dy*k;z=qz+dz*k;const d=map(x,y,z);if(d<.012){hit=true;m=mat;break}k+=d*.9}
   }
   if(hit){
    if(run<0)run=i;
    if(m){                                            // no face, only the word drifting in the dark
     const f=floor(t*1.6+hash(i,j)*9);
     if(hash(i+f*3,j*7+f)>.9)out[hash(j,i)>.6?6:3].push(WORD[(i+j)%4],px,py);
    }else{
     const e=.02,d0=map(x,y,z);
     let a=map(x+e,y,z)-d0,b=map(x,y+e,z)-d0,c=map(x,y,z+e)-d0;const n=hypot(a,b,c)||1;a/=n;b/=n;c/=n;
     const vx=a*cy-c*sy,vz=a*sy+c*cy;                 // back to view space, light from upper left
     let l=max(0,-.62*vx+.6*b+.5*vz);l=l*l*.95+.1+.35*(1-cl(vz*1.6))*(vx>0?.9:.2);
     l=cl(l*(v<-.9?max(.35,1+(v+.9)*.5):1)+(hash(i,j)-.5)*.08);
     out[min(6,floor(l*7))].push(RAMP[min(12,floor(l*13))],px,py);
    }
   }else{
    if(run>=0){g.fillRect(run*cw-.3,j*ch-.3,(i-run)*cw+.6,ch+.6);run=-1}
    if(i<cols){const w=sin(i*.07+t*.35)+sin(j*.16-t*.28)+sin((i+j*2)*.045+t*.2);
     if(w>.55&&(i+j)%2==0)back.push(RAMP[min(7,floor((w-.55)*3.4))],px,py)}
   }
  }
 }
 const put=(c,l)=>{g.fillStyle=c;for(let k=0;k<l.length;k+=3)g.fillText(l[k],l[k+1],l[k+2])};
 put('#e23a10',back);out.forEach((l,k)=>put(TONE[k],l));
}
function loop(now){raf=0;if(now-last>40){last=now;draw(now)}if(seen&&!still.matches)raf=requestAnimationFrame(loop)}
const go=()=>{if(still.matches)draw(0);else if(seen&&!raf)raf=requestAnimationFrame(loop)};
addEventListener('pointermove',e=>{lastMove=performance.now();ty=max(-.9,min(.9,(ox-e.clientX)/W*1.5));tp=max(-.3,min(.3,(e.clientY-oy)/H*.6))},{passive:true});
fit();
const ro=new ResizeObserver(()=>{fit();draw(still.matches?0:performance.now())});ro.observe(cv);
const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;go()});io.observe(cv);
still.addEventListener('change',go);
}
