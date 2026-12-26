// Run node tests/worlds.cjs. Exercise the actual renderer without a browser,
// camera or sound device. Validate drawing commands, not screenshot pixels.
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { join } = require('node:path')
const html = fs.readFileSync(join(__dirname, '..', 'index.html'), 'utf8')
const script = html.split('<script>')[1].split('</script>')[0]
const menu = html.split('<optgroup label="Worlds">')[1].split('</optgroup>')[0]
const names = Array.from(menu.matchAll(/<option>([^<]+)<\/option>/g), m => m[1])
assert.deepEqual(names, ['Magnetism','Mycelium','Abyss','Cathedral','Aurora','Cosmos','Iris','Starling','Mirage'])
const noop = () => {}
let stack = 0, calls = 0
function draw(...args) {
  for (const x of args) {
    if (typeof x === 'number') assert(Number.isFinite(x))
    assert.notEqual(x, undefined)
  }
  calls++
}
class Path2D {}
for (const name of ['moveTo','lineTo','quadraticCurveTo','bezierCurveTo','arc','ellipse','closePath','rect','addPath'])
  Path2D.prototype[name] = draw
function gradient(...args) {
  draw(...args)
  return { addColorStop: draw }
}
const ctx = Object.assign(new Path2D(), {
  setTransform:draw, scale:draw, translate:draw, rotate:draw, transform:draw, beginPath:noop,
  fill:draw, stroke:draw, clip:draw, fillRect:draw, createRadialGradient:gradient, createLinearGradient:gradient,
  save() { stack++ }, restore() { assert(--stack >= 0) },
  set globalAlpha(v) { assert(v >= 0 && v <= 1) },
  set lineWidth(v) { assert(v > 0 && Number.isFinite(v)) }
})
function setup(search, reduced=false) {
  const elements = new Map()
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      append:noop, add:noop, play:noop, pause:noop, addEventListener:noop, setAttribute:noop,
      classList:{ add:noop, toggle:noop, remove:noop, contains:()=>false },
      style:{setProperty:noop}, dataset:{}, options:[], children:[{dataset:{}},{dataset:{}}],
      checked:true, selectedIndex:0, hidden:true,
      value:({quality:'auto', fold:8, threshold:50, speed:.65, gain:1, volume:.58})[id]
    })
    return elements.get(id)
  }
  const document = {
    querySelector:()=>({getContext:()=>ctx}), getElementById:element, createElement:element,
    documentElement:element('root'), body:element('body'), addEventListener:noop
  }
  const window = { addEventListener:noop, location:{search,hash:'',href:'https://example.org/'+search} }
  window.self=window.top=window
  const env = vm.createContext({
    window, document, matchMedia:()=>({matches:reduced}), Path2D, performance, TextEncoder, URLSearchParams,
    Audio:class {}, Option:class {}, navigator:{}, crypto:require('node:crypto').webcrypto,
    innerWidth:1280, innerHeight:720, devicePixelRatio:1, requestAnimationFrame:noop, cancelAnimationFrame:noop,
    setTimeout:noop, clearTimeout:noop, clearInterval:noop, setInterval:noop, assert, names
  })
  const run = code => vm.runInContext(code, env)
  run(script)
  return run
}
const run = setup('')
run(`
  assert.equal(visualMode,'Journey')
  assert.equal(landscapes.length,names.length)
  assert.equal(anchors.length,names.length)
  const walk = new Set([worldName()])
  for(let i=1;i<names.length;i++){
    goWorld(pickWorld());voyage.fade=1;walk.add(worldName())
  }
  assert.equal(walk.size,names.length)
  goWorld(0);voyage.fade=1;stepWorld(-1);assert.equal(worldName(),'Mirage')
  stepWorld(1);assert.equal(worldName(),'Magnetism')
  followJourney();assert(voyage.held);followJourney();assert(!voyage.held)
  const sample=Array.from({length:42},(_,i)=>({theme:i,energy:(i%9)/9,density:(i%7)/7,
    bright:(i%13)/13,tonal:(i%11)/11,kind:'Passage',impact:0}))
  const mapped=prepareCues({sections:sample})
  assert.equal(new Set(mapped.sections.map(s=>s.world)).size,names.length)
  assert(mapped.sections.every(s=>Number.isInteger(s.form)))
  // The Journey button returns a pinned world to automatic travel.
  setVisualMode('Iris')
  assert.equal(worldName(),'Iris')
  followJourney()
  assert.equal(visualMode,'Journey')
  const storyTest=Array.from({length:513},(_,i)=>.004+.004*Math.cos(i))
  story.previous=Float32Array.from(storyTest);story.binHz=48000/2048;playing=true
  Object.assign(voices,{body:.74,kick:.51,snap:.38,air:.32,song:.52,pitch:.59})
  Object.assign(timbre,{strength:1,bass:.6,drums:.28,lead:.38,wash:.8,pads:.45,
    notes:[{n:.37,age:.44,azimuth:.32,pan:.42,site:1,power:.63}],
    flashes:[{n:.65,age:.08,power:.74}]})
  const moods=Object.values(worldLooks)
`)
function paint(code) {
  calls=0
  run(code+';paint()')
  assert(calls>100)
  assert.equal(stack,0)
}
for (const name of names.slice(6)) {
  const pinned=setup('?world='+name.toLowerCase(),true)
  assert(pinned('still && voyage.fade===1'))
  assert.equal(pinned('worldName()'),name)
  assert.equal(pinned('visualMode'),name)
  pinned('paint();stepWorld();assert.equal(voyage.fade,1)')
  run("setVisualMode('"+name+"');voyage.fade=1")
  for (let d=0;d<3;d++) for (const [w,h] of [[1366,768],[390,844]]) for(let k=0;k<4;k++) {
    paint(`detail=${d};innerWidth=${w};innerHeight=${h};resize();
      $('color').selectedIndex=${(d+k)%3};t+=1.53;timbre.look=moods[${k}];`)
  }
}
for (let i=0;i<names.length;i++) for (let j=0;j<names.length;j++) {
  if (i===j || (i<6 && j<6)) continue
  paint(`voyage.from=${i};voyage.at=${j};voyage.fade=.43;weave=true`)
}
run(`
  setVisualMode('Journey');voyage.held=false;playing=true;mode='music'
  // A quiet stretch between the intro and build is the only eligible cue.
  const example=['Intro','Verse','Build','Drop','Outro'].map((kind,i)=>({world:i,kind,energy:i*.1}))
  const visited=new Set()
  for(let index=0;index<3;index++){
    const route=journeyRoute({index,seed:12,map:{sections:example}})
    assert.deepEqual([route[0],...route.slice(2)],[0,2,3,4])
    visited.add(route[1])
  }
  assert.equal(visited.size,3)
  for(const mood of Object.keys(sessions)){
    for(let seed=0;seed<24;seed++){
      const score=scoreFor({version:18,mood,index:0,seed,plan:[{bar:0,controls:defaultParams(),pin:null}]})
      const old=score.map.sections.map(c=>c.world)
      const route=journeyRoute(score)
      assert.deepEqual(score.map.sections.map(c=>c.world),old)
      assert.equal(route[0],old[0]);assert.equal(route.at(-1),old.at(-1))
      for(const i of [6,7,8])assert(route.includes(i))
      performance14={parts:[{score,base:0}]}
      clearDirection()
      score.map.sections.forEach((cue,i)=>{
        direction.index=i;direction.last=cue.start+.1
        if(!seed && i===2){
          const held=voyage.at
          followJourney();assert.equal(followMap(),false);assert.equal(voyage.at,held)
          followJourney()
        }
        assert(followMap());assert.equal(voyage.at,route[i])
      })
    }
  }
`)
console.log('Nine worlds, live and mapped journeys, direct links, reduced motion, three detail levels and 42 transitions OK')
