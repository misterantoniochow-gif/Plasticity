// Run with Node 18+ from the repository root. No dependencies.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const source = ['data', 'model', 'checkpoint'].map(name =>
  fs.readFileSync('src/' + name + '.js', 'utf8')).join('\n')
const {Model, checkpoint, random, N, R} = vm.runInNewContext(
  source + '\n;({Model, checkpoint, random, N, R})', {atob, Uint8Array})
const initial = new Model()
initial.a.set(checkpoint.a)
initial.b.set(checkpoint.b)
const base = initial.score()
assert.equal(base.toFixed(1), '95.9')
const rows = ['mask_seed,disabled,baseline_pct,lesioned_pct,output_only_pct,full_pct']
const results = []
const demo = fs.readFileSync('default-trial.csv','utf8').trim().split('\n').slice(1)
for (let seed=823; seed<=832; seed++) {
  const rnd = random(seed)
  const damaged = new Model(initial)
  const ids = Array.from(damaged.off.keys()).map(id => [rnd(),id])
    .sort((a,b) => a[0]-b[0]).slice(0,72).map(pair => pair[1])
  for (const id of ids) damaged.off[id] = 1
  const after = damaged.score()
  const full = new Model(damaged)
  const output = new Model(damaged)
  let f, o
  for (let epoch=0; epoch<R; epoch++) {
    f = full.epoch(epoch,'full')
    o = output.epoch(epoch,'output')
    if (seed === 823) {
      const fields = demo[epoch].split(',')
      assert.equal(ids.map(i=>i+1).join(' '), fields[2])
      assert.equal(after, Number(fields[4]))
      assert.equal(f, Number(fields[6]))
      assert.equal(o, Number(fields[7]))
    }
  }
  assert.deepEqual(output.a, initial.a)
  for (const id of ids) {
    assert.deepEqual(full.a.slice(id*65,id*65+65),initial.a.slice(id*65,id*65+65))
    for(let k=0;k<10;k++){
      const j=k*(N+1)+id
      assert.equal(full.b[j],initial.b[j])
      assert.equal(output.b[j],initial.b[j])
    }
  }
  rows.push([seed,ids.length,base,after,o,f].join(','))
  results.push([after,o,f])
}
const means=[0,1,2].map(j=>results.reduce((sum,row)=>sum+row[j],0)/results.length)
console.log('Mean test accuracy (lesioned, output only, full)',means)
console.log('Full retraining wins',results.filter(r=>r[2]>r[1]).length)
console.log('Default trial reproduced. Disabled weights and frozen input layer verified.')
fs.writeFileSync('mask-comparison.csv',rows.join('\n')+'\n')
