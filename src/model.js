// Alpaydin & Kaynak, Optical Recognition of Handwritten Digits (1998).
// UCI, https://doi.org/10.24432/C50P49, CC BY 4.0. Repacked as bytes.
const N=96, E=20, R=12
function random(seed){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
class Model{
 constructor(other){
  const rand=random(12345)
  this.h=new Float64Array(N)
  this.y=new Float64Array(10)
  this.off=new Uint8Array(N)
  this.a=new Float64Array(N*65)
  this.b=new Float64Array(10*(N+1))
  if(other){for(let k of ['a','b','off'])this[k].set(other[k])}
  else for(let m of [this.a,this.b]) for(let i=0;i<m.length;i++)m[i]=(rand()-.5)*.49
 }
 forward(d,s=0){
  let {a,b,h,y,off}=this
  for(let j=0;j<N;j++){
   if(off[j]){h[j]=0;continue}
   let t=j*65,v=a[t+64]
   for(let i=0;i<64;i++)v+=a[t+i]*d[s+i]*.0625
   h[j]=Math.max(0,v)
  }
  let best=0
  for(let k=0;k<10;k++){
   let t=k*(N+1),v=b[t+N]
   for(let j=0;j<N;j++)v+=b[t+j]*h[j]
   y[k]=v
   if(v>y[best])best=k
  }
  return best
 }
 softmax(){
  let max=Math.max(...this.y),sum=0
  for(let k=0;k<10;k++)sum+=this.y[k]=Math.exp(this.y[k]-max)
  for(let k=0;k<10;k++)this.y[k]/=sum
 }
 score(){
  let n=0
  for(let i=0;i<test.length;i+=65)n+=this.forward(test,i)===test[i+64]
  return 100*n/(test.length/65)
 }
 epoch(num,mode='train'){
  let rand=random(num+927), order=Array.from({length:train.length/65},(_,i)=>i*65)
  let rate=mode==='train'?.025/(1+num*.11):.014/(1+num*.18)
  let {a,b,h,y}=this
  for(let n=order.length-1;n>=0;n--){
   let p=Math.floor(rand()*(n+1)),s=order[p];order[p]=order[n]
   this.forward(train,s);this.softmax()
   for(let k=0;k<10;k++){
    y[k]=rate*((train[s+64]===k)-y[k])
    b[k*(N+1)+N]+=y[k]
   }
   for(let j=0;j<N;j++)if(h[j]>0){
    let delta=0
    for(let k=0;k<10;k++){
     let t=k*(N+1)+j
     delta+=b[t]*y[k]
     b[t]+=h[j]*y[k]
    }
    if(mode!=='output'){
     a[j*65+64]+=delta
     for(let i=0;i<64;i++)a[j*65+i]+=delta*train[s+i]*.0625
    }
   }
  }
  return this.score()
 }
}
