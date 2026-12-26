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
for (const name of names) {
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
  if (i===j) continue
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
// A synthetic C major voicing isolates the three illuminated panes. The
// pitched note is A, and hats, kicks and broadband wash add no chord tones.
const play = setup('?world=Cathedral')
play(`
  ac={currentTime:.18}
  const tick=1/30
  const score={mood:'Signal',seed:1,bpm:90,version:17,
    map:{sections:[{start:0,end:4,theme:2},{start:4,end:8,theme:4},{start:8,end:12,theme:2}]},
    events:['pad','cloud','strings','wash','kick','hat','ep'].map((voice,k)=>({
      voice,beat:0,note:[60,64,67,66,36,42,69][k],vel:.81,dur:1,phrase:voice==='ep'}))}
  playing=true;mode='music';performance14={origin:0,paused:0,until:12,parts:[{base:0,score}]}
  direction.index=0;story.recent=piece.crest=.81;story.longTerm=.52
  readEnsemble(tick,true,1)
  assert.equal(timbre.chord,1|1<<4|1<<7)
  assert.equal(timbre.note,9)
  const nave=sceneStory(3)
  const progress=(frames)=>{for(let i=0;i<frames;i++)advanceChapters(tick,true,1)}
  progress(1);paint();progress(6);paint()
  assert(nave.panes[0]>.4&&nave.panes[1]>.4&&nave.panes[4]>.4)
  assert.equal(nave.panes[2],0)
  assert(nave.chime>0&&nave.strike>0)
  ac.currentTime=1.38;readEnsemble(tick,true,1)
  assert.equal(timbre.chord,0)
  direction.index=1;progress(20);assert.equal(nave.echo,0)
  direction.index=2;progress(1);assert(nave.echo>.7)
  const travel=nave.motionTime
  $('speed').value=0;progress(15);assert.equal(nave.motionTime,travel)
  $('speed').value=2;progress(1);assert(nave.motionTime>travel&&nave.motionTime<travel+.13)
  const age=nave.time,amount=nave.growth
  assert(amount>0)
  voyage.at=1;voyage.fade=1;progress(700);paint()
  assert.equal(nave.time,age);assert.equal(nave.growth,amount)
  assert(sceneStory(1).growth>.45)
  voyage.from=1;voyage.at=3;voyage.fade=.5;progress(3);paint()
  assert(nave.time>age);assert.equal(nave.visits,2)
  const paused=nave.time
  advanceChapters(.04,null,1);advanceChapters(.04,true,0)
  assert.equal(nave.time,paused)
  story.recent=0;progress(140);assert(nave.hush>.75)
  clearStory(true);assert.equal(sceneStory(3),nave)
  clearStory();assert.notEqual(sceneStory(3),nave)
  assert(chapters.every(c=>!c.time&&!c.visits&&!c.growth&&!c.themes))
  // Stereo sources can supply spectral color without an event list.
  story.tonal=.9;story.energy=.6;story.peakHz=440;story.binHz=10
  story.previous=new Float32Array(255);story.previous[44]=1
  story.previous[33]=.73;story.previous[39]=.59;story.previous[70]=.01
  assert.equal(heardPitches(),1<<9|1<<4|1<<7)
  story.tonal=.04;assert.equal(heardPitches(),0)
  story.tonal=.9;scoreOn=false;readEnsemble(tick,true,1)
  assert.equal(timbre.chord,1<<9|1<<4|1<<7)
  advanceChapters(tick,true,1);assert.equal(sceneStory(3).themes,0)
  assert.equal(sceneStory(3).chord,timbre.chord)
  const pairs=[[0,8],[1,3],[2,3],[2,4],[3,4],[4,5],[5,8],[6,7]]
  for(const [i,j] of pairs){
    assert(choreographed(crossingKind(i,j)))
    assert.equal(crossingKind(i,j),crossingKind(j,i))
    for(const fade of [.17,.5,.86]){
      voyage.from=i;voyage.at=j;voyage.fade=fade;weave=true;paint()
      goWorld(i,true);assert(Math.abs(voyage.fade+fade-1)<1e-6);paint()
      weave=false;paint()
    }
  }
`)
assert.equal(stack,0)
// Slow display updates must not slow the nine worlds' scene clocks.
// The detector and gesture filters keep their short steps.
const pace = setup('?world=Mirage')
pace(`
  detail=2;innerWidth=1536;innerHeight=730;devicePixelRatio=1.25;resize()
  const fullLight=w
  frames=6;fps=6;meanDraw=4
  adapt();adapt();adapt()
  assert(compactRaster && w<fullLight && detail===2)
  const compactWidth=w
  paint()
  for(let i=0;i<16;i++){fps=60;adapt()}
  assert(!compactRaster && w===fullLight && detail===2)
  $('quality').value='2';applyQuality(2);fps=4
  for(let i=0;i<12;i++)adapt()
  assert(!compactRaster && w===fullLight)
  playing=true;mode='file';foresight=false
  ac={sampleRate:48000,currentTime:0}
  an={fftSize:2048,minDecibels:-100,maxDecibels:-30,
    getByteFrequencyData(b){b.fill(160)},getFloatTimeDomainData(b){b.fill(0)}}
  bins=new Uint8Array(1024)
  const world=sceneStory(8)
  for(let i=0;i<40;i++)analyse(.08,.25)
  assert.equal(world.time,10);assert(world.motionTime>8)
  assert(music.clock<3.21)
  still=true;analyse(.08,.25);assert.equal(world.time,10)
  still=false;playing=false;analyse(.08,.25);assert.equal(world.time,10)
  assert(compactWidth>=900)
`)
assert.equal(stack,0)
console.log('Nine worlds, adaptive raster and slow-frame timing, score and spectral cues, visual memory, 72 transitions, reversals, three detail levels and reduced motion OK')
