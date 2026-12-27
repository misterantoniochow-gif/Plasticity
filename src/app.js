const $=id=>document.getElementById(id)
const paths={matrix:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 history:'M3 12a9 9 0 1 0 2.5-6.3L3 8m0-5v5h5m4-1v5l3 2',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 reset:'M3 12a9 9 0 1 0 2.5-6.3L3 8m0-5v5h5',
 fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 mouse:'M4 3l16 7-7 2 5 6-2 2-6-6-2 7z',
 shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 pen:'m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5',
 info:'M21.5 12A9.5 9.5 0 1 1 2.5 12a9.5 9.5 0 0 1 19 0M12 11v5m0-9v.5',
 zap:'M14 2 4 14h7l-1 8 10-12h-7z',
 activity:'M2 12h5l3-9 4 18 3-9h5',
 play:'M6 4v16l13-8z',close:'M5 5l14 14M5 19 19 5',check:'m4 12 5 5L20 6'
}
function icon(k){return '<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg></i>'}
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
for(let i=0;i<6;i++)$('logo').innerHTML+='<ellipse rx="9" ry="19" transform="rotate('+i*30+')" fill="none" stroke="currentColor" stroke-width="1.55"/>'
$('guide').ariaLabel='Lab guide';$('historyBtn').ariaLabel='History'
let net=new Model(),baseline,training=[],injury=null,runs={},shown='full',mode=0,busy=false,sample=43,drawn=null,records=[],seed=823
const pct=n=>n.toFixed(1)+'%', current=()=>runs[shown]?.scores.at(-1)??injury?.score??training.at(-1)
function load(){
 net=new Model();net.a.set(checkpoint.a);net.b.set(checkpoint.b)
 baseline=new Model(net);training=checkpoint.history.slice()
}
function predict(){
 let source=drawn||test,start=drawn?0:sample*65
 let p=net.forward(source,start);net.softmax()
 let c=$('digit').getContext('2d')
 c.fillStyle='#05080d';c.fillRect(0,0,96,96)
 for(let i=0;i<64;i++){
  c.fillStyle='rgba(119,247,255,'+source[start+i]/16+')'
  c.fillRect(8+10*(i%8),8+10*Math.floor(i/8),10,10)
 }
 $('source').textContent=drawn?'Your digit':'Test digit · '+test[start+64]
 $('pred').textContent=p
 let ok=drawn?null:p===test[start+64]
 $('check').className=drawn?'':ok?'good':'bad'
 $('check').innerHTML=(drawn?'':icon(ok?'check':'close'))+pct(net.y[p]*100)
 $('probs').innerHTML=Array.from(net.y,(v,i)=>'<span title="'+i+' · '+pct(v*100)+'" class="'+(i===p?'win':'')+'"><b style="height:'+26*v+'px"></b>'+i+'</span>').join('')
}
$('next').onclick=()=>{drawn=null;sample=(sample+1+Math.floor(Math.random()*1796))%1797;predict()}
function graph(){
 let vals=injury?[training.at(-1),injury.score]:training
 let end=injury?R+1:E
 let x=i=>36+i*260/end,y=v=>94-.88*v
 let svg='<defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#1fd8ff" stop-opacity=".16"/><stop offset="1" stop-color="#1fd8ff" stop-opacity=".01"/></linearGradient></defs>'
 for(let n of [0,50,100])svg+='<text x="0" y="'+(y(n)+3.5)+'" font-size="11" fill="#939fac">'+n+'%</text><path d="M36 '+y(n)+'H296" stroke="#30363f" stroke-dasharray="3 3"/>'
 function series(a,color,offset=0,fill=false){
  let path=a.map((v,i)=>(i?'L':'M')+x(i+offset)+' '+y(v)).join(' ')
  let last=x(a.length-1+offset)
  if(fill)svg+='<path d="'+path+'V94H36Z" fill="url(#shade)"/>'
  svg+='<path d="'+path+'" fill="none" stroke="'+color+'" stroke-linejoin="round" stroke-width="2.3" vector-effect="non-scaling-stroke"/><circle cx="'+last+'" cy="'+y(a.at(-1))+'" r="3.8" stroke="white" stroke-width="1.4" fill="'+color+'"/>'
  a.forEach((v,i)=>svg+='<circle r="6" fill="transparent" cx="'+x(i+offset)+'" cy="'+y(v)+'"><title>'+pct(v)+'</title></circle>')
 }
 if(injury)svg+='<path d="M36 '+y(vals[0])+'H296" stroke="#8196aa" stroke-dasharray="4 3"/>'
 series(vals,'#3ee8fa',0,!injury)
 for(let k of ['output','full'])if(runs[k])series([injury.score,...runs[k].scores],k==='output'?'#b18aff':'#3ee8fa',1)
 $('graph').innerHTML='<svg role="img" aria-label="Test accuracy by epoch" viewBox="0 0 300 100" preserveAspectRatio="none">'+svg+'</svg>'
 $('epochs').textContent=(injury?(runs[shown]?.scores.length||0):training.length-1)+' epochs'
 $('legend').innerHTML=injury?(Object.keys(runs).map(k=>'<b style="background:'+(k==='output'?'#b18aff':'#3ee8fa')+'"></b>'+(k==='full'?'Full':'Output')).join(' ')||'After lesion'):'Training'
}
function update(){
 if(!injury)changes=false
 weightMode()
 predict()
 let score=current(),done=runs[shown]?.scores.length===R
 $('score').innerHTML=score.toFixed(1)+'<small>%</small>'
 let delta=score-(done?injury.score:training.at(-1))
 $('delta').textContent=injury?(delta>0?'+':'')+delta.toFixed(1)+' pp '+(done?'recovered':'vs. start'):''
 $('delta').className=delta>=0?'good':'bad'
 $('state').textContent=busy?injury?'Recovering':'Training':done?'Retrained':injury?'Lesioned':'Healthy'
 $('state').className=busy?'busy':injury&&!done?'hurt':''
 $('active').textContent=(N-net.off.reduce((a,b)=>a+b))+' / '+N
 graph()
 $('damage').disabled=busy||!!injury
 $('recover').disabled=busy||!injury
 $('recover').innerHTML=icon('play')+(done?'Run again':busy&&injury?'Recovering…':'Start recovery')
 $('hint').textContent=busy?'Learning from training examples':injury?'Disabled units stay offline':mode===1?'Click to set the region center':'Click to disable a neuron'
 $('message').innerHTML=busy?'Epoch '+(injury?runs[shown].scores.length:training.length-1)+' of '+(injury?R:E):done?'<button id="details">View results</button> · <button id="restore">Restore baseline</button>':injury?'Same lesion for every run. <button id="restore">Undo lesion</button>':'Apply a lesion to unlock recovery.'
 if($('details'))$('details').onclick=results
 if($('restore'))$('restore').onclick=restore
 for(let el of document.querySelectorAll('.lesion button,.lesion input,.lesion select'))el.disabled=busy||!!injury
 $('method').disabled=$('reset').disabled=busy
}
function restore(){
 net=new Model(baseline);injury=null;runs={};center=-1;update()
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function retrain(){
 busy=true;injury=null;runs={};center=-1;net=new Model();training=[net.score()];update()
 for(let i=0;i<E;i++){
  await wait(100)
  training.push(net.epoch(i));update()
 }
 baseline=new Model(net);busy=false;update()
}
function setMode(n){
 mode=n;center=-1
 Array.from($('modes').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 $('params').hidden=n===2;$('single').hidden=n!==2
 $('hint').textContent=n===1?'Click to set the region center':'Click to disable a neuron'
}
Array.from($('modes').children).forEach((b,i)=>b.onclick=()=>setMode(i))
for(let i=0;i<N;i++)$('unit').add(new Option('Neuron '+(i+1),i))
$('size').oninput=()=>{
 let n=+$('size').value
 $('size').style.setProperty('--pct',(n-5)/.9+'%')
 $('amount').textContent=n+'%'
 $('size').title=Math.round(n*N/100)+' of 96 units'
}
function injure(individual){
 if(injury||busy)return
 let n=individual!=null?1:Math.round(N*$('size').value/100)
 let rnd=random(seed),a=points[center<0?Math.floor(rnd()*N):center]
 rnd=random(seed)
 let indices=individual!=null?[individual]:points.map(({x,y,z},i)=>[mode===0?rnd():(x-a.x)**2+(y-a.y)**2+(z-a.z)**2,i]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(pair=>pair[1])
 for(let i of indices)net.off[i]=1
 injury={net:new Model(net),score:net.score(),indices,type:individual!=null?'Individual':mode?'Region':'Random'}
 update()
}
$('damage').onclick=()=>injure(mode===2?+$('unit').value:null)
$('recover').onclick=async()=>{
 if(!injury||busy)return
 let strategy=$('method').value
 runs={};busy=true;changes=true
 for(let k of strategy==='both'?['full','output']:[strategy])runs[k]={net:new Model(injury.net),scores:[]}
 shown=Object.keys(runs)[0];net=runs[shown].net;update()
 for(let i=0;i<R;i++){
  await wait(210)
  for(let [k,r] of Object.entries(runs))r.scores.push(r.net.epoch(i,k))
  update()
 }
 busy=false
 records.unshift({type:injury.type,ids:injury.indices.map(i=>i+1),baseline:training.at(-1),lesion:injury.score,full:runs.full?.scores,output:runs.output?.scores})
 update();results()
}
function modal(title,html){
 $('title').textContent=title;$('body').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
}
const closeModal=()=>$('modal').close()
$('close').onclick=closeModal
$('modal').onclick=e=>{if(e.target===$('modal')){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeModal()}}
function results(){
 let rows=Object.entries(runs).map(([k,r])=>'<tr><td>'+(k==='full'?'Full retraining':'Output only')+'</td><td>'+pct(r.scores.at(-1))+'</td><td>'+signed(r.scores.at(-1)-injury.score)+' pp</td></tr>').join('')
 modal('Recovery results','<p>'+injury.indices.length+' of 96 hidden units stayed disabled for all 12 epochs. The original network scored '+pct(training.at(-1))+'.</p><table><tr><th>Stage</th><th>Accuracy</th><th>Gain</th></tr><tr><td>After lesion</td><td>'+pct(injury.score)+'</td><td>—</td></tr>'+rows+'</table><p>Gain is measured in percentage points from the injured score. Each strategy starts with the same surviving weights and sees the same examples in the same order.</p>'+Object.keys(runs).map(k=>'<button class="cta '+(k==='output'?'dark':'')+'" id="show'+k+'">Inspect '+(k==='full'?'full retraining':'output only')+'</button>').join(''))
 for(let k of Object.keys(runs))$('show'+k).onclick=()=>{shown=k;net=runs[k].net;closeModal();update();$('hint').textContent=k==='full'?'Viewing full retraining':'Viewing output only'}
}
function signed(x){return (x>0?'+':'')+x.toFixed(1)}
$('historyBtn').onclick=()=>{
 modal('Trial history',records.length?'<p>Completed runs in this session, newest first. Scores are measured on 1,797 test digits.</p><table><tr><th>Lesion</th><th>Injured</th><th>Full</th><th>Output</th></tr>'+records.map(r=>'<tr><td>'+r.type+' · '+r.ids.length+'</td><td>'+pct(r.lesion)+'</td><td>'+(r.full?pct(r.full.at(-1)):'—')+'</td><td>'+(r.output?pct(r.output.at(-1)):'—')+'</td></tr>').join('')+'</table><button class="cta dark" id="export">Download CSV</button>':'<p>Complete a recovery run to compare your trials here. History lasts until you reload the page.</p>')
 if($('export'))$('export').onclick=()=>{
  let lines=['trial,pattern,disabled_ids,baseline_pct,injured_pct,epoch,full_pct,output_pct']
  records.slice().reverse().forEach((r,j)=>{for(let i=0;i<R;i++)lines.push([j+1,r.type,r.ids.join(' '),r.baseline,r.lesion,i+1,r.full?.[i],r.output?.[i]].join(','))})
  let a=document.createElement('a');a.download='plasticity-trials.csv';a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
}
$('reset').onclick=()=>{
 modal('Reset experiment','<p>Restore the trained model or watch it learn from scratch for 20 epochs. Either choice clears the current lesion and keeps completed trials in History.</p><button class="cta" id="resetFast">Restore trained network</button><button class="cta dark" id="resetSlow">Train from scratch</button>')
 $('resetFast').onclick=()=>{closeModal();restore()}
 $('resetSlow').onclick=()=>{closeModal();retrain()}
}
$('about').onclick=()=>modal('Test accuracy','<p>The percentage of 1,797 held-out digits classified correctly. None of the 13 test writers contributed training examples.</p><p>The graph shows accuracy after each epoch. After damage, it switches to the original score, the immediate drop and each recovery epoch. The dashed reference marks the original accuracy.</p><p>The percentage beside a single prediction is its softmax probability, which can be high even for an incorrect guess.</p>')
$('guide').onclick=()=>modal('Lab guide',`
<p>Can a network recover a skill when some of its neurons stay permanently offline?</p>
<h3>1. Inspect the trained network</h3>
<p>Drag to orbit the brain. Use the fit button to restore the camera. Shuffle digits or draw one. Each large dot represents one of 96 hidden ReLU units. Cyan means positive activation for this input. The brain shape, filaments and moving pulses are illustrative. The model connects 64 pixels to the hidden layer, then to 10 outputs. There are no hidden-to-hidden connections.</p>
<h3>2. Apply a lesion</h3>
<p>Random uses a fixed shuffle so you can repeat a trial. Region selects neighbors in the 3D model. Click a center or use the preset. Individual disables a single unit. Positions have no anatomical or functional meaning. Percentages round to the nearest unit.</p>
<h3>3. Compare recovery</h3>
<p>Output only changes the final classifier. Full retraining also adapts the surviving feature detectors. Both use 12 passes over 3,823 training digits, stochastic gradient descent and cross-entropy. No disabled unit comes back.</p>
<h3>Inspect actual weights</h3>
<p>Open Weights to see each hidden unit as a column, with incoming pixel weights above and outgoing digit weights below. Biases are omitted. Show changes subtracts the injured weights. Colors scale to the largest absolute value in each frame. Black is zero, gray is disabled. Hover or tap for exact values. Output-only recovery leaves the entire input matrix unchanged.</p>
<h3>What does this tell us?</h3>
<p>Changing the strength of surviving connections is a simplified analogy for plasticity. This artificial network learns by backpropagation. Its results cannot predict recovery in people. One fixed initialization and lesion pattern limit generalization.</p>
<h3>Data</h3>
<p>E. Alpaydin &amp; C. Kaynak (1998). <a href="https://doi.org/10.24432/C50P49" target="_blank" rel="noopener">Optical Recognition of Handwritten Digits</a>, UCI Machine Learning Repository. <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Repacked as bytes and scaled to [0, 1].</p>`)
$('draw').onclick=()=>{
 modal('Draw a digit','<p>Draw one large digit from 0 to 9. Your sketch stays on this device and is used only for prediction.</p><canvas id="pad" width="256" height="256"></canvas><button class="cta" id="use" disabled>Predict digit</button><button class="cta dark" id="clear">Clear</button>')
 let pad=$('pad'),c=pad.getContext('2d'),drawing=false
 c.lineWidth=26;c.lineCap=c.lineJoin='round';c.strokeStyle='white'
 function stroke(e,start){
  let b=pad.getBoundingClientRect(),x=(e.clientX-b.left)*256/b.width,y=(e.clientY-b.top)*256/b.height
  if(start){c.beginPath();c.moveTo(x,y)}
  c.lineTo(x+.01,y);c.stroke();$('use').disabled=false
 }
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);drawing=true;stroke(e,true)}
 pad.onpointermove=e=>{if(drawing)stroke(e)}
 pad.onlostpointercapture=()=>drawing=false
 $('clear').onclick=()=>{c.clearRect(0,0,256,256);$('use').disabled=true}
 $('use').onclick=()=>{
  let a=c.getImageData(0,0,256,256).data,l=256,r=0,t=256,b=0
  for(let i=0;i<65536;i++)if(a[i*4+3]>64){l=Math.min(l,i%256);r=Math.max(r,i%256);t=Math.min(t,i>>8);b=Math.max(b,i>>8)}
  let s=252/Math.max(r-l+1,b-t+1)
  c.clearRect(0,0,256,256)
  let tmp=document.createElement('canvas');tmp.width=tmp.height=256
  tmp.getContext('2d').putImageData(new ImageData(a,256,256),0,0)
  c.drawImage(tmp,l,t,r-l+1,b-t+1,128-(r-l+1)*s/2,128-(b-t+1)*s/2,(r-l+1)*s,(b-t+1)*s)
  a=c.getImageData(0,0,256,256).data;drawn=new Float32Array(64)
  for(let i=0;i<65536;i++)drawn[(i>>13)*8+((i%256)>>5)]+=a[i*4+3]/(255*64)
  closeModal();predict()
 }
}
function hit(e){
 let b=$('brain').getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
 let min=Math.max(11,scale*13),index=-1
 points.forEach((p,i)=>{let d=Math.hypot(x-p.X,y-p.Y);if(d<min){index=i;min=d}})
 return {index,x,y}
}
$('brain').onpointermove=e=>{
 if(drag){
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(hypot(dx,dy)>5||drag.moved){
   drag.moved=true
   yaw=drag.yaw+dx*.008;pitch=max(-1.48,min(1.48,drag.pitch-dy*.008))
   dirty=true;hover=-1;$('tip').style.display='none';canvas.style.cursor='grabbing'
   return
  }
 }
 let {index,x,y}=hit(e);hover=index
 $('brain').style.cursor=index>=0?'pointer':'grab'
 let tip=$('tip');tip.style.display=index>=0?'block':'none'
 if(index>=0){
  tip.style.left=Math.max(4,Math.min($('view').clientWidth-172,x+16))+'px'
  tip.style.top=Math.max(2,y-38)+'px'
  tip.textContent='Neuron '+(index+1)+' · '+(net.off[index]?'Disabled':'ReLU '+net.h[index].toFixed(2))
 }
}
$('brain').onpointerleave=()=>{hover=-1;$('tip').style.display='none'}
$('brain').onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch};$('brain').setPointerCapture(e.pointerId)}
$('brain').onpointercancel=()=>{drag=null;dirty=true}
$('brain').onpointerup=e=>{
 let click=drag&&!drag.moved&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<6;drag=null;dirty=true;canvas.style.cursor='grab'
 let {index}=hit(e)
 if(click&&index>=0&&!injury&&!busy){
  if(mode===1){center=index;$('hint').textContent='Region centered on neuron '+(index+1)}
  else{setMode(2);$('unit').value=index;injure(index)}
  $('tip').style.display='none'
 }
}
$('plus').onclick=()=>{zoom=Math.min(1.75,zoom+.25);layout()}
$('minus').onclick=()=>{zoom=Math.max(.75,zoom-.25);layout()}
$('fit').onclick=()=>{zoom=1;[yaw,pitch]=home;layout()}
load();anatomy();setMode(0);$('size').oninput();update()
new ResizeObserver(layout).observe($('view'));layout()
let lastFrame=-100,reduced=matchMedia('(prefers-reduced-motion: reduce)')
function animate(t){if(!weightView&&t-lastFrame>32){paint(reduced.matches?0:t);lastFrame=t}requestAnimationFrame(animate)}
requestAnimationFrame(animate)
