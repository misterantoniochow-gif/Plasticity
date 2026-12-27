"""Build the portable app with Python 3. Regenerate the checkpoint using Node.js."""
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parent
source = root / 'src'
def read(name):
    return (source / name).read_text(encoding='utf-8')

base = read('data.js') + read('model.js')
trainer = """
let net = new Model(), history = [net.score()]
for (let i=0; i<E; i++) history.push(net.epoch(i))
console.log('const checkpoint='+JSON.stringify({a:[...net.a], b:[...net.b], history})+';')
"""
(source / 'checkpoint.js').write_bytes(subprocess.check_output(['node'], input=(base + trainer).encode()))
setup, start = read('app.js').split('load();anatomy()')
js = base + read('checkpoint.js') + setup + read('brain.js') + read('weights.js') + '\nload();anatomy()' + start
html = read('index.html').replace('/*CSS*/', read('style.css')).replace('/*JS*/', js)
(root / 'index.html').write_text(html, encoding='utf-8')
