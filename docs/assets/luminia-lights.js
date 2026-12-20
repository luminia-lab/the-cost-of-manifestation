// 盧米尼亞首屏：三種質地的光同時存在，各有自己的節奏。只描述質地，不對應任何人物。
(()=>{
const box=document.querySelector('.lume-field'),cv=box.querySelector('canvas'),btn=box.querySelector('button'),ctx=cv.getContext('2d');
const L=[
 {hue:40,sat:85,count:620,size:.75,gain:.5,speed:.55,coherence:1,residue:.955,flicker:.05,radius:.2,x:.36,y:.34,dx:.06,dy:.05,w:.11,beat:17,low:.35,ph:.0},
 {hue:12,sat:90,count:90,size:1.9,gain:1,speed:1.3,coherence:.35,stall:1,frag:.9,residue:.8,flicker:.35,radius:.15,x:.7,y:.6,dx:.05,dy:.06,w:.16,beat:11,low:.0,ph:.45},
 {hue:205,sat:60,count:340,size:.95,gain:.55,speed:.28,coherence:.8,pull:-.6,residue:.93,flicker:.02,radius:.12,x:.32,y:.74,dx:.07,dy:.04,w:.08,beat:23,low:.2,ph:.7}];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let N=0,acc=0,last=0,T=0,seen=true,playing=!still,img;
const field=(x,y,t)=>Math.sin(x*1.7+t)*Math.cos(y*1.3-t*.7)+.5*Math.sin((x+y)*.9+t*.5);
const FALL=new Float32Array(257);for(let i=0;i<257;i++)FALL[i]=Math.exp(-i/50);
const TONE=[11,13,12].map(b=>{const a=new Uint8ClampedArray(1025);for(let i=0;i<1025;i++)a[i]=b+(255-b)*(1-Math.exp(-i/1024*6*1.15));return a});
function rgb(h,s,l){h=((h%360)+360)%360;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return[f(0),f(8),f(4)]}
for(const p of L){p.t=Math.random()*100;p.clock=Math.random()*170|0;p.burst=0;const R=p.radius;
 p.q=Array.from({length:p.count},()=>{const a=Math.random()*6.283,r=Math.sqrt(Math.random())*R;return{x:Math.cos(a)*r,y:Math.sin(a)*r,l:Math.random()*6.283}})}
function size(){N=Math.max(160,Math.min(320,Math.round(cv.clientWidth*Math.min(devicePixelRatio||1,2))));cv.width=cv.height=N;img=ctx.createImageData(N,N);for(const p of L)p.buf=new Float32Array(N*N*3)}
function splat(buf,x,y,r,c,a){const R=Math.ceil(r*2.2),X=Math.round(x),Y=Math.round(y);
 for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const u=X+i,v=Y+j;if(u<0||v<0||u>=N||v>=N)continue;const dx=u-x,dy=v-y,e=(dx*dx+dy*dy)*50/(r*r);if(e>256)continue;const w=a*FALL[e|0],o=(v*N+u)*3;buf[o]+=c[0]*w;buf[o+1]+=c[1]*w;buf[o+2]+=c[2]*w}}
function step(){T+=1/60;for(const p of L){const R=p.radius,k=R/.3;p.t+=.008;p.clock++;let go=1;
 if(p.stall){const f=(p.clock%170)/170;if(f<.62)go=.06;else if(f<.68){go=4;p.burst=1}else go=1.2}p.burst*=.93;
 const b=p.buf,m=b.length;for(let i=0;i<m;i++){const v=b[i];if(v)b[i]=v<.0005?0:v*p.residue}
 const cx=(p.x+p.dx*Math.sin(T*p.w+p.ph*6))*N,cy=(p.y+p.dy*Math.cos(T*p.w*.8+p.ph*9))*N;
 for(const q of p.q){const a=field(q.x*3/k,q.y*3/k,p.t)*6.283*p.coherence+(1-p.coherence)*Math.random()*6.283,v=p.speed*.004*go*k;
  q.x+=Math.cos(a)*v;q.y+=Math.sin(a)*v;const r=Math.hypot(q.x,q.y)||1e-4,g=(r-R*.8)*.01/r;q.x-=q.x*g;q.y-=q.y*g;
  if(p.pull){q.x+=q.y*.002*-p.pull-q.x*.0015*-p.pull;q.y+=-q.x*.002*-p.pull-q.y*.0015*-p.pull}
  if(p.frag&&Math.random()<.004*p.frag*(1+p.burst*20)){q.x*=1.25;q.y*=1.25}
  if(r>R*1.6||Math.random()<.006){const z=Math.random()*6.283,s=Math.random()*R*.6;q.x=Math.cos(z)*s;q.y=Math.sin(z)*s}
  q.l+=.01;const fl=1-p.flicker+p.flicker*Math.sin(q.l*17+q.x*40);
  splat(b,cx+q.x*N,cy+q.y*N,Math.max(.75,p.size*(1+p.burst*.8)*N/380),rgb(p.hue+15*Math.sin(q.l),p.sat/100,(55+20*Math.sin(q.l*3))/100),(.35+p.burst*.4)*fl*p.gain)}}}
// 每一道光自己亮、自己暗
const glow=p=>{const s=.5+.5*Math.sin((T/p.beat+p.ph)*6.283);return p.low+(1-p.low)*s*s*(3-2*s)};
function draw(){const d=img.data,[A,B,C]=TONE,[p,q,r]=L,a=p.buf,b=q.buf,c=r.buf,u=glow(p)*170.6,v=glow(q)*170.6,w=glow(r)*170.6,m=a.length;
 for(let i=0,o=0;o<m;i+=4,o+=3){const x=a[o]*u+b[o]*v+c[o]*w|0,y=a[o+1]*u+b[o+1]*v+c[o+1]*w|0,z=a[o+2]*u+b[o+2]*v+c[o+2]*w|0;d[i]=A[x>1024?1024:x];d[i+1]=B[y>1024?1024:y];d[i+2]=C[z>1024?1024:z];d[i+3]=255}
 ctx.putImageData(img,0,0)}
function frame(now){const dt=Math.min(50,now-last);last=now;if(playing&&seen&&!document.hidden){acc+=dt;if(acc>=33){let n=0;while(acc>=16.6&&n++<2){acc-=16.6;step()}if(acc>50)acc=0;draw()}}requestAnimationFrame(frame)}
const label=()=>{btn.textContent=playing?btn.dataset.pause:btn.dataset.play};
btn.addEventListener('click',()=>{playing=!playing;label()});
new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(cv);
let W=0;new ResizeObserver(()=>{if(cv.clientWidth===W)return;W=cv.clientWidth;size();for(let i=0;i<(still?200:50);i++)step();draw()}).observe(cv);
label();requestAnimationFrame(n=>{last=n;frame(n)});
})();
