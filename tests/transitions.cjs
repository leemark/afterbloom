// Run with Node.js and FFmpeg. Only the eight existing recordings are used.
'use strict'
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { execFileSync } = require('node:child_process')
const root = join(__dirname, '..')
const html = readFileSync(join(root, 'index.html'), 'utf8')
const js = html.slice(html.indexOf('function makeMovement('),html.indexOf('function sameTake('))
const {scoreFor, followingScore, defaultParams, sessionEditor, sessions, passages} =
  Function(js+'\nreturn {scoreFor, followingScore, defaultParams, sessionEditor, sessions, passages}')()
const rate = 44100

function decode(tag) {
  const data = execFileSync('ffmpeg', ['-v','error','-i',join(root,'audio',tag+'.mp3'),
    '-ar',String(rate),'-ac','2','-f','f32le','pipe:1'], {maxBuffer:64*1024*1024})
  const input = new Float32Array(data.buffer,data.byteOffset,data.byteLength/4)
  const channels=[new Float32Array(input.length/2),new Float32Array(input.length/2)]
  for(let j=0;j<input.length;j++)channels[j%2][j>>1]=input[j]
  return channels
}

function render(score,source,lead,first,last) {
  const frame=b=>Math.round(b*rate*240/score.bpm)
  const blocks=[]
  const step=sessionEditor(score,source,first,(left,right,pos,end)=>{
    const bar=first+blocks.length
    assert.equal(pos,frame(bar+1))
    assert.equal(end,frame(32))
    for(const samples of [left,right]){
      assert.equal(samples.length,pos-frame(bar))
      assert(samples.every(x=>Number.isFinite(x)&&Math.abs(x)<=.961))
    }
    blocks.push([left,right])
  },lead)
  for(let i=first;i<=last;i++)assert.equal(step(),i<31)
  return blocks
}

function checkJoin(outgoing,incoming) {
  for(const c of [0,1]){
    const a=outgoing[c],b=incoming[c]
    // A join should be on the scale of the surrounding sample changes.
    let maxStep=0,energy=0
    for(let j=1;j<=441;j++){
      maxStep=Math.max(maxStep,Math.abs(a.at(-j)-a.at(-j-1)),Math.abs(b[j]-b[j-1]))
      energy+=a.at(-j)**2+b[j-1]**2
    }
    assert(energy/882>1e-8,'silent seam')
    assert(Math.abs(a.at(-1)-b[0])<2*maxStep+.0001,'abrupt seam')
  }
}

for(const mood of Object.keys(sessions)){
  const takes={[mood]:decode(mood),[mood+'2']:decode(mood+'2')}
  for(const seed of [6,7]){
    const score=scoreFor({mood,version:18,index:0,seed,plan:[{bar:0,controls:defaultParams(),pin:null}]})
    const next=followingScore(score),source=takes[score.reel],other=takes[next.reel]
    assert.notEqual(score.reel,next.reel)
    // Exercise a natural tail and the difficult last-source-clip to first
    // case. Lumen's second take ends just before the end of its last bar.
    for(const exhausted of [false,true]){
      if(exhausted){
        score.map.sections[7].offset=passages[score.reel].at(-1).start
        score.map.sections[0].offset=0
      }
      const lead={score,source}
      const [last]=render(score,source,null,31,31)
      const [loop]=render(score,source,lead,0,0)
      const [opening,second]=render(next,other,lead,0,1)
      checkJoin(last,loop)
      checkJoin(last,opening)
      checkJoin(opening,second)
      assert.deepEqual(render(next,other,lead,1,1)[0],second,'partial buffer replay')
      // At time zero both crossfades still carry the same outgoing signal.
      for(const c of [0,1])assert.equal(loop[c][0],opening[c][0])
    }
    const [outgoing,incoming]=render(score,source,null,3,4)
    checkJoin(outgoing,incoming)
  }
  console.log(mood,'passages, both movement directions, partial edits and WAV loops OK')
}
