// Run with node tests/sessions.cjs, using only the built-in Node modules.
'use strict'
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const html = readFileSync(join(__dirname, '..', 'index.html'), 'utf8')
const start = html.indexOf('function makeMovement(')
const end = html.indexOf('function sameTake(', start)
const window = { location: {} }
const { readTake, takeURL, musicHash, scoreFor, followingScore, sessions, passages, sessionEditor } =
  Function('window','const embedded=false;'+html.slice(start,end)+'\nreturn {readTake,takeURL,musicHash,scoreFor,followingScore,sessions,passages,sessionEditor}')(window)
function parse(hash) {window.location.hash=hash;return readTake()}
for(const h of ['Grove-1-1','15-Hush-1-1','17-Lumen-1-1','18-Signal-1-1','18-Velvet-1-0',
  '18-Grove-1-1~01e1e1e1e1e1ex29','18-Lumen-1-1~01e1e1e1e1e1ex09'])assert(!parse('#music='+h),h)
assert.equal(Object.keys(sessions).length,4)
for (const mood of Object.keys(sessions)) {
  const mixes=new Set(),scenes=new Set()
  for (const tag of [mood,mood+'2']) {
    const src='audio/'+tag+'.mp3'
    assert(html.includes('<script id="reel-'+tag+'" type="audio/mpeg" data-src="'+src+'"></script>'))
    const data=readFileSync(join(__dirname,'..',src))
    assert(data.length>1e5 && (data.subarray(0,3).toString()==='ID3'||data[0]===255))
  }
  for (let seed=0;seed<80;seed++){
    const hash='#music=18-'+mood+'-'+seed+'-1'
    let score=scoreFor(parse(hash))
    assert.equal(musicHash(score),hash)
    window.location.protocol = 'file:'
    assert.equal(takeURL(score),hash)
    window.location.protocol = 'https:'
    window.location.href = 'https://example.test/afterbloom/?ignored#older'
    assert.equal(takeURL(score),'https://example.test/afterbloom/'+hash)
    assert.equal(score.ambient,mood==='Hush')
    mixes.add(score.reel+'-'+score.map.sections.map(s=>s.theme).join(','))
    const home=score.map.sections[0]
    for(let i=0;i<5;i++){
      assert.equal(score.index,i)
      assert.deepEqual(scoreFor(parse(musicHash(score))),score)
      assert.equal(score.map.sections.length,8)
      assert.equal(score.map.curve.length,128)
      assert(score.map.curve.every(Number.isFinite))
      if(i===3)assert.equal(score.map.sections[0].world,home.world)
      for (const [k,cue] of score.map.sections.entries()) {
        assert(cue.end>cue.start&&cue.offset>=0&&Number.isFinite(cue.energy))
        assert.equal(cue.peaks.length,248)
        assert(cue.world>=0&&cue.world<6)
        assert.equal(cue.title,passages[score.reel][cue.theme].title)
        if(k)assert.notEqual(cue.world,score.map.sections[k-1].world)
        scenes.add(cue.world)
      }
      score=followingScore(score)
    }
    score=scoreFor(parse(hash))
    const pin=score.phrases[4]
    const controls={...score.plan[0].controls,space:.22,energy:.91}
    const edited=scoreFor({...score,plan:[...score.plan,{bar:6,controls,pin}]})
    assert.deepEqual(scoreFor(parse(musicHash(edited))),edited)
    assert.deepEqual(edited.map.sections.slice(0,2),score.map.sections.slice(0,2))
    const next=followingScore(edited)
    assert.deepEqual(next.phrases[0],pin)
    assert.deepEqual(scoreFor(parse(musicHash(next))),next)
    assert.equal(scoreFor({...next,seed:seed+1,index:0}).map.sections[0].title,score.map.sections[4].title)
  }
  assert(mixes.size>60 && scenes.size===6)
  console.log(mood,mixes.size,'distinct edits, six base worlds, pinned passages and links OK')
}
