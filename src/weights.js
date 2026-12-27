let weightView=false,changes=false
const grid=$('matrix'),mc=grid.getContext('2d')
let chartBox
function weightAt(j,i,ref){
 return i<64?ref.a[j*65+i]:ref.b[(i-64)*(N+1)+j]
}
function weightMode(){
 $('mapSwitch').innerHTML=weightView?'Network':icon('matrix')+'Weights'
 $('view').classList.toggle('weights',weightView)
 $('brain').hidden=weightView
 $('weights').hidden=!weightView
 $('heading').textContent=weightView?'Weights':'Network view'
 $('tip').style.display='none'
 $('change').disabled=!injury
 $('change').textContent=changes?'Show weights':'Show changes'
 if(weightView)drawWeights()
 else layout()
}
function drawWeights(){
 if(!weightView)return
 let w=grid.clientWidth,h=grid.clientHeight,dpr=Math.min(devicePixelRatio,2)
 grid.width=Math.round(w*dpr);grid.height=Math.round(h*dpr)
 mc.setTransform(dpr,0,0,dpr,0,0)
 let dx=w/96,dy=(h-62)/74
 let top=i=>i*dy+(i<64?27:61)
 chartBox={dx,dy,top}
 mc.font='500 13px -apple-system, sans-serif';mc.fillStyle='#c5cdd6'
 mc.fillText('64 pixel inputs → 96 hidden units',0,17)
 mc.fillText('96 hidden units → 10 digit outputs',0,top(64)-10)
 let max=0
 for(let j=0;j<N;j++)if(!net.off[j])for(let i=0;i<74;i++)max=Math.max(max,Math.abs(weightAt(j,i,net)-(changes?weightAt(j,i,injury.net):0)))
 for(let j=0;j<N;j++)for(let i=0;i<74;i++){
  let v=weightAt(j,i,net)-(changes?weightAt(j,i,injury.net):0)
  mc.fillStyle=net.off[j]?'#444b59':'#05080c';mc.fillRect(dx*j,top(i),dx+.15,dy+.15)
  if(!net.off[j]){
   mc.fillStyle=v>0?'#37e9ff':'#b18aff';mc.globalAlpha=Math.sqrt(Math.abs(v)/(max||1))
   mc.fillRect(j*dx,top(i),dx*.94,dy*.96);mc.globalAlpha=1
  }
 }
 $('scaleText').textContent=(changes?'Change since lesion':'Weight')+' · ±'+max.toFixed(3)
}
function inspectWeight(e){
 let b=grid.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,{dx,dy,top}=chartBox
 let j=Math.floor(x/dx),i=Math.floor((y-(y>=top(64)?61:27))/dy)
 let tip=$('tip')
 if(j<0||j>=96||i<0||i>73||y>=top(63)+dy&&y<top(64)){tip.style.display='none';return}
 let v=weightAt(j,i,net),diff=injury?v-weightAt(j,i,injury.net):0
 tip.style.display='block';tip.style.left=Math.min($('view').clientWidth-218,b.left+x-$('view').getBoundingClientRect().left+5)+'px'
 tip.style.top=(b.top+y-$('view').getBoundingClientRect().top-60)+'px'
 tip.innerHTML='Neuron '+(j+1)+' · '+(i<64?'Pixel '+(i+1):'Output '+(i-64))+'<br>'+(net.off[j]?'Disabled':v.toFixed(4)+(injury?' · Δ '+diff.toFixed(4):''))
}
grid.onpointermove=grid.onpointerdown=inspectWeight
grid.onpointerleave=()=>{$('tip').style.display='none'}
$('change').onclick=()=>{changes=!changes;weightMode()}
$('mapSwitch').onclick=()=>{weightView=!weightView;weightMode()}
new ResizeObserver(drawWeights).observe(grid)
