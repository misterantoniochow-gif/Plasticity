// The brain is a schematic map. Only the 96 large markers are hidden units.
const outline='M 61 329 C 23 319 19 263 43 230 Q 32 202 64 173 Q 74 131 122 116 Q 141 77 204 70 Q 245 34 313 39 Q 365 9 422 31 Q 472 11 528 43 Q 592 42 629 85 Q 673 92 698 138 Q 739 156 738 204 Q 775 237 760 278 C 793 341 733 380 675 370 Q 648 435 524 421 C 513 444 543 481 546 500 L 501 509 Q 480 465 447 444 Q 410 428 418 394 C 362 393 322 436 257 413 Q 212 414 200 362 Q 156 389 124 355 Q 77 362 61 329 Z'
const folds=[
'M43 230 Q60 193 115 195 T196 152 Q239 130 261 154 T309 138',
'M64 173 Q95 145 123 153 T171 132 Q200 101 222 110 T286 86 Q319 79 339 100',
'M122 116 Q151 96 188 110','M204 70 Q237 60 259 82','M313 39 Q353 40 369 69 T355 135 Q314 161 308 202 T274 249',
'M422 31 Q404 57 412 96 C429 146 358 155 361 206 Q362 227 339 241',
'M528 43 Q477 38 470 78 Q457 112 486 128 T536 124 Q556 105 578 118',
'M629 85 Q598 90 567 81 T512 90','M698 138 Q662 112 634 138 Q610 162 574 150 T517 172 Q488 210 464 180 T430 182 Q413 191 403 221',
'M738 204 Q707 175 674 187 T613 174','M760 278 Q750 230 701 243 C628 257 628 200 570 207 Q536 215 523 240',
'M43 300 Q69 265 111 272 Q136 276 164 244 T219 231 Q250 261 266 206 Q267 184 244 181',
'M110 272 Q86 307 121 326 T172 302 Q175 263 210 270',
'M200 362 C194 311 237 295 276 283 Q315 270 359 270 C417 273 465 223 499 255 T568 261 Q593 238 624 273 T700 287 Q733 280 742 315',
'M245 393 Q222 353 275 333 C337 310 362 350 418 294 Q445 268 483 293 T545 298 Q589 273 617 319',
'M307 418 Q283 376 334 378 T401 354 Q431 326 469 343',
'M418 394 C495 347 500 303 560 332 Q600 347 626 339 T675 370',
'M447 444 Q467 418 503 422','M524 421 Q479 398 506 364'
]
// Surface coordinates are independent of camera position and of the classifier.
const points=[],links=[],mesh=[],dust=[],tau=Math.PI*2
let zoom=1,hover=-1,center=-1,drag,scale=1,ox=0,oy=0,dirty=true
const home=[-.31,-.17]
let [yaw,pitch]=home
const canvas=$('brain'),ctx=canvas.getContext('2d'),layer=document.createElement('canvas'),bg=layer.getContext('2d')
let width,height,ratio
const {sin,cos,abs,max,min,sqrt,exp,hypot}=Math
function anatomy(){
 const rand=random(2954),tmp=document.createElement('canvas');tmp.width=800;tmp.height=530
 const c=tmp.getContext('2d')
 // Chamfer distance to the drawn sulci gives a continuous relief field.
 c.lineWidth=2
 for(let d of folds)c.stroke(new Path2D(d))
 const mask=c.getImageData(0,0,800,530).data,D=new Float32Array(800*530)
 for(let i=0;i<D.length;i++)D[i]=mask[4*i+3]?0:100
 for(let i=801;i<D.length-801;i++)D[i]=min(D[i],D[i-1]+1,D[i-800]+1,D[i-801]+1.41,D[i-799]+1.41)
 for(let i=D.length-802;i>800;i--)D[i]=min(D[i],D[i+1]+1,D[i+800]+1,D[i+801]+1.41,D[i+799]+1.41)
 const brain=outline.split('Q 648')[0]+'Q 600 330 536 350 Q 480 360 418 394 C 362 393 322 436 257 413 Q 212 414 200 362 Q 156 389 124 355 Q 77 362 61 329 Z'
 const cerebellum='M469 374 Q480 325 573 328 Q674 318 689 370 C703 435 568 461 508 430 Q466 414 469 374 Z'
 const stem='M410 366 Q443 341 486 364 Q510 387 508 418 Q510 457 546 507 L504 519 Q481 471 438 441 Q398 417 410 366 Z'
 function surface(d,cx,cy,half,z0,part,M,L){
  let shape=new Path2D(d),edge=[]
  for(let j=0;j<L;j++){
   let a=j*tau/L,low=0,high=460
   for(let n=0;n<13;n++){
    let r=(low+high)/2
    if(c.isPointInPath(shape,cx+r*cos(a),cy+r*sin(a)))low=r;else high=r
   }
   edge.push(low)
  }
  let base=mesh.length
  for(let i=0;i<=M;i++)for(let j=0;j<L;j++){
   let t=(i+.001)*Math.PI/(M+.002),a=j*tau/L+.001*sin(6*t),r=edge[j]*sin(t)
   let x=cx+cos(a)*r,y=cy+sin(a)*r,z=cos(t)*half
   let u=x+5*sin(y*.076+z*.04)+4*sin(.128*y+.05*x)+.12*z,v=y+5*cos(.06*x+.05*z)+2*cos(.13*x-.04*y)+.08*z
   let dist=D[Math.round(v)*800+Math.round(u)]||0
   let f=2.3*sin(x*.084+y*.072+sin(.09*y))+1.4*cos(y*.103-z*.11)+1.2*sin(z*.18+x*.05)
   let groove=exp(-dist*dist/135)
   if(part===1){f=2.6*sin(.61*y+.002*(x-570)**2+z*.06);groove=.25}
   if(part===2){f=sin(.26*x-.11*y);groove=0}
   let amount=(f-groove*23+4)*(part===0?1:.75)
   x+=cos(a)*sin(t)*amount;y+=sin(a)*sin(t)*amount
   z+=amount*cos(t)
   mesh.push({x:x-400,y:y-258,z:part===0?Math.sign(z0)*(z>=0?abs(z0)+z:5+(abs(z0)-5)*max(0,1+z/half)**3):z,groove,dist,part,i,j,id:mesh.length,L,M,noise:rand()})
  }
  for(let i=0;i<=M;i++)for(let j=0;j<L;j++){
   const p=mesh[base+i*L+j],a=mesh[base+i*L+(j+1)%L],b=mesh[base+min(i+1,M)*L+j],q=mesh[base+i*L+(j+L-1)%L],s=mesh[base+max(i-1,0)*L+j]
   let A=a.x-q.x,B=a.y-q.y,C=a.z-q.z,X=b.x-s.x,Y=b.y-s.y,Z=b.z-s.z
   let nx=B*Z-C*Y,ny=C*X-A*Z,nz=A*Y-B*X,len=hypot(nx,ny,nz)||1
   if(part!==0||z0>0)len=-len
   p.nx=nx/len;p.ny=ny/len;p.nz=nz/len;p.a=a;p.b=b;p.d=mesh[base+min(i+1,M)*L+(j+1)%L]
  }
 }
 surface(brain,382,219,112,121,0,126,284)
 surface(brain,382,219,112,-121,0,126,284)
 surface(cerebellum,579,381,144,0,1,58,136)
 surface(stem,468,419,54,0,2,50,92)
 let pool=mesh.filter(p=>p.i>6&&p.i<p.M*.64&&p.groove<.75&&p.part!==2)
 for(let i=0;i<N;i++){
  let best=-1,winner
  for(let n=0;n<100;n++){
   let a=pool[Math.floor(rand()*pool.length)]
   let d=points.reduce((m,p)=>min(m,(a.x-p.x)**2+(a.y-p.y)**2+(a.z-p.z)**2),1e7)
   if(d>best){best=d;winner=a}
  }
  points.push(winner)
 }
 for(let [i,a] of points.entries())for(let [j,b] of points.entries()){
  if(j>=i)continue
  let d=hypot(a.x-b.x,a.y-b.y,a.z-b.z)
  if(d<164||rand()<.1&&d<258)links.push({i,j,curve:(rand()-.5)*.37})
 }
 for(let i=0;i<620;i++)dust.push({x:rand()*1200-600,y:rand()*720-360,z:rand()*720-360,noise:rand()})
}
function layout(){
 width=canvas.clientWidth;height=canvas.clientHeight;ratio=min(devicePixelRatio,2)
 if(!width||!height)return
 if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
  canvas.width=layer.width=Math.round(width*ratio);canvas.height=layer.height=Math.round(height*ratio)
  ctx.setTransform(ratio,0,0,ratio,0,0);bg.setTransform(ratio,0,0,ratio,0,0)
 }
 scale=min((width-24)/820,(height-(width<600?93:108))/560)*zoom
 ox=width/2;oy=height/2+(width<600?10:8)
 $('minus').disabled=zoom<=.75;$('plus').disabled=zoom>=1.75
 dirty=true
}
function project(){
 let cy=cos(yaw),sy=sin(yaw),cx=cos(pitch),sx=sin(pitch)
 // Fit the projected extents at every orientation before applying user zoom.
 let top=0,bottom=0,span=0
 for(let i=0;i<mesh.length;i+=17){
  let p=mesh[i],z=p.z*cy-p.x*sy,k=1450/(1450-p.y*sx-z*cx)
  let y=(p.y*cx-z*sx)*k
  top=min(top,y);bottom=max(bottom,y);span=max(span,abs((p.x*cy+p.z*sy)*k))
 }
 scale=min((width-24)/max(820,2*span+20),(height-(width<600?93:108))/max(560,bottom-top+30))*zoom
 oy=height/2+(width<600?12:8)-(top+bottom)*scale*.5
 function move(p){
  let z=p.z*cy-p.x*sy
  p.depth=p.y*sx+z*cx
  p.k=scale*1450/(1450-p.depth)
  p.X=ox+p.k*(p.x*cy+p.z*sy)
  p.Y=oy+p.k*(p.y*cx-z*sx)
 }
 for(let p of mesh){
  move(p)
  let z=p.nz*cy-p.nx*sy
  p.face=p.ny*sx+z*cx
  let light=.3-.36*(p.nx*cy+p.nz*sy)-.48*(p.ny*cx-z*sx)
  p.lum=max(.03,min(1,(.21+.29*light+.55*(1-abs(p.face))**3)*(1-.74*p.groove)*(.79+.21*p.noise)))
 }
 for(let p of dust)move(p)
}
function circle(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function halo(c,x,y,r,inner,outer){
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,inner);g.addColorStop(1,outer)
 circle(c,x,y,r,g)
}
function render(){
 project()
 let c=bg;c.clearRect(0,0,width,height)
 c.save()
 c.globalCompositeOperation='lighter'
 for(let p of dust){
  c.globalAlpha=.05+.42*p.noise
  circle(c,p.X,p.Y,.32+p.noise**6*1.15,'#5395d5')
 }
 c.globalAlpha=1
 const compact=!!drag
 // Depth-dependent pigment and rim lighting over the folded surface.
 for(let p of mesh){
  if(p.face<-.05||p.i===0||p.i===p.M||compact&&p.j%2)continue
  let near=min(1,max(.06,(p.depth+255)/445))**1.55
  let bright=p.lum*near
  let r=min(1.8,p.k*(.76+.55*p.noise))*(compact?1.5:1)
  c.fillStyle=p.depth<30?'#6960e9':p.face<.35?'#62cbff':'#419cfa'
  c.globalAlpha=min(1,(p.part===2?.24:.08)+bright*1.35)*min(1,p.i/12,(p.M-p.i)/12)
  c.fillRect(p.X-r/2,p.Y-r/2,r,r)
 }
 for(let p of mesh){
  if(p.face<-.06||p.i===0||p.i===p.M)continue
  let a=p.a,b=p.b
  if(compact&&p.j%3!==0)continue
  if(p.i%2===0||p.j%3===0){
   let near=min(1,max(.09,(p.depth+290)/460))**1.5
   c.globalAlpha=min(.8,p.lum*near*.95+(p.part===2?.21:0))*min(1,p.i/14,(p.M-p.i)/14)
   c.strokeStyle=p.depth<50?'#5145d0':p.face<.25?'#4ec8fb':'#267bf3'
   c.lineWidth=.66*min(1.45,max(.75,p.k))
   c.beginPath()
   if(p.i%2===0){c.moveTo(a.X,a.Y);c.lineTo(p.X,p.Y)}
   if(p.j%3===0){c.moveTo(p.X,p.Y);c.lineTo(b.X,b.Y)}
   c.stroke()
  }
 }
 // Contour the two sides of the grooves so the cortex is legible at oblique angles.
 if(!compact){
  for(let p of mesh){
   if(p.part||p.face<-.12||p.i>=p.M||p.dist>42)continue
   let v=[p,p.a,p.d,p.b,p]
   let lum=min(1,max(0,(p.depth+200)/400))
   for(let d of [5,8,11,15,20]){
    let started=false
    for(let j=0;j<4;j++){
     let a=v[j],b=v[j+1]
     if((a.dist<d)===(b.dist<d))continue
     let t=(d-a.dist)/(b.dist-a.dist),x=a.X+(b.X-a.X)*t,y=a.Y+(b.Y-a.Y)*t
     if(!started){c.beginPath();c.moveTo(x,y);started=true}
     else {
      c.lineTo(x,y)
      c.lineWidth=scale*.87
      c.globalAlpha=lum*(d===11?.62:d===8?.4:.23)
      c.strokeStyle=p.face<.42?'#7c66ff':'#3cafff'
      c.stroke();started=false
     }
    }
   }
  }
 }
 c.globalAlpha=1
 for(let {i,j,curve} of links){
  let a=points[i],b=points[j]
  let near=min(1,max(.12,((a.depth+b.depth)*.5+270)/480))
  c.lineWidth=.7*min(1.4,max(.7,scale))
  c.globalAlpha=.07+near**2*.49
  c.strokeStyle='#638aff'
  c.beginPath();c.moveTo(a.X,a.Y)
  c.quadraticCurveTo((a.X+b.X)*.5+(a.Y-b.Y)*curve,(a.Y+b.Y)*.5-(a.X-b.X)*curve,b.X,b.Y);c.stroke()
 }
 c.restore()
 dirty=false
}
function paint(time){
 if(dirty)render()
 let c=ctx,h=net.h,peak=max(.001,...h)
 c.clearRect(0,0,width,height)
 c.drawImage(layer,0,0,width,height)
 c.save()
 c.globalCompositeOperation='lighter'
 for(let [k,{i,j,curve}] of links.entries()){
  let a=points[i],b=points[j]
  if(!h[i]&&!h[j]||net.off[i]||net.off[j])continue
  let u=(time*.00032+k*.371)%1,v=1-u
  let x=(a.X+b.X)*.5+(a.Y-b.Y)*curve,y=(a.Y+b.Y)*.5-(a.X-b.X)*curve
  let near=min(1,max(.08,((a.depth+b.depth)*.5+260)/460))
  c.globalAlpha=near*(h[i]&&h[j]?.84:.34)
  c.beginPath();c.moveTo(a.X,a.Y);c.quadraticCurveTo(x,y,b.X,b.Y)
  c.strokeStyle='#12c3ff';c.lineWidth=.9;c.stroke()
  let px=a.X*v*v+2*x*u*v+b.X*u*u,py=a.Y*v*v+2*y*u*v+b.Y*u*u
  circle(c,px,py,1.65,'#88ffff')
  halo(c,px,py,6,'#15eaffad','#15eaff00')
 }
 c.restore()
 for(let i of drawOrder.sort((a,b)=>points[a].depth-points[b].depth)){
  let {X:x,Y:y,depth,k}=points[i],v=h[i]/peak
  let near=min(1,max(.12,(depth+290)/465)),pulse=sin(time*.0029+i*3)
  let r=clampRadius(k*(v?4.7+v*3.5:4.1))*(.6+.47*near)
  c.globalAlpha=i===hover?1:.25+.75*near
  if(net.off[i]){
   circle(c,x,y,r+1,'#ff677b');circle(c,x,y,r,'#220f24')
  }else{
   let hot=v>0
   c.globalCompositeOperation='lighter'
   halo(c,x,y,r*(hot?5.5+pulse*.5:3.6),hot?'#00b4ffaa':'#8a50ff99',hot?'#009aff00':'#6e43ff00')
   halo(c,x,y,r*2,hot?'#00faff':'#935fff',hot?'#00cfff00':'#8047ff00')
   c.globalCompositeOperation='source-over'
   circle(c,x,y,r+1,hot?'#00efff':'#b695ff')
   circle(c,x,y,r,hot?'#08bddf':'#734eef')
   halo(c,x-r*.17,y-r*.21,r*.97,hot?'#ffffff':'#eeeaff',hot?'#6fffff52':'#cba8ff44')
  }
  c.globalAlpha=1
  if(i===hover||mode===1&&center===i&&!injury){
   c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.arc(x,y,r+6,0,tau);c.stroke()
  }
 }
}
const drawOrder=Array.from({length:N},(_,i)=>i)
function clampRadius(r){return min(14,max(width<500?2.6:3.5,r))}
