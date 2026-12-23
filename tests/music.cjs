// Run with node tests/music.cjs. Exercise the actual inline composer and
// replay codec without starting the browser UI or an audio device.
'use strict'
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')

const html = readFileSync(join(__dirname, '..', 'index.html'), 'utf8')
const start = html.indexOf('function makeMovement(')
const end = html.indexOf('function sameTake(', start)
assert(start >= 0 && end > start, 'Check the music engine boundaries')
const window = { location: {} }
const { readTake, musicHash, scoreFor, followingScore, render15 } = Function('window',
  html.slice(start, end) + '\nreturn { readTake, musicHash, scoreFor, followingScore, render15 }'
)(window)

function open(hash) {
  window.location.hash = hash
  const take = readTake()
  assert(take, hash)
  return scoreFor(take)
}

function roundTrip(score) {
  const hash = musicHash(score)
  const replay = open(hash)
  assert.equal(musicHash(replay), hash)
  for (const field of ['events', 'chords', 'map', 'phrases', 'plan', 'leadIn']) {
    assert.deepEqual(replay[field], score[field], 'Replay mismatch in ' + field)
  }
}

const legacy = open('#music=Signal-140014-1')
assert.equal(legacy.key, 'G minor')
assert.equal(legacy.chords[0], 'E♭maj9')
assert.equal(legacy.events.length, 710)
assert.equal(musicHash(legacy), '#music=Signal-140014-1')
roundTrip(legacy)

const prelude = open('#music=15-Signal-140014-1')
const home = open('#music=15-Signal-140014-4')
const opening = s => s.events.filter(e => e.phrase && e.beat < 16)
const line = s => opening(s).map(e => [e.beat, e.note])
assert.equal(prelude.arc, 'Prelude')
assert.equal(prelude.key, 'E♭ Dorian')
assert.equal(prelude.map.peak.start, 60)
assert.equal(home.arc, 'Homecoming')
assert.deepEqual(opening(prelude).map(e => e.note), [66, 68, 73, 72, 68, 63, 66])
assert.deepEqual(line(home), line(prelude))
assert.equal(opening(prelude)[0].voice, 'ep')
assert.equal(opening(home)[0].voice, 'felt')
roundTrip(prelude)
roundTrip(home)

// An edit in the last eight bars must survive in the next movement's lead-in.
const initial = prelude.plan[0]
const pin = prelude.phrases[1]
const controls = { ...initial.controls, energy: 0.71, memory: 0.88, space: 0.34 }
const plan = [initial, { bar: 6, controls, pin: null }, { bar: 26, controls, pin }]
const edited = scoreFor({ ...prelude, plan })
assert.notDeepEqual(edited.events, prelude.events)
roundTrip(edited)
const next = followingScore(edited)
assert.equal(next.index, 1)
assert.deepEqual(next.plan, [{ bar: 0, controls, pin }])
assert.deepEqual(next.leadIn.events, edited.events.filter(e => e.beat >= 96))
roundTrip(next)

const fresh = scoreFor({ ...prelude, seed: 99, plan: next.plan })
assert.deepEqual(fresh.phrases[0], pin)
roundTrip(fresh)

// The new engine reuses the score. It changes the sound and the route.
// Reconstruct the source the same way a bar edit or worker fallback does.
function firstBar(score, solo = '', size = 0) {
  const frames = Math.round(44100 * 240 / score.bpm)
  const pcm = new Float32Array(2 * frames)
  let offset = 0
  const next = render15(score, solo, (l, r) => {
    pcm.set(l, offset)
    pcm.set(r, frames + offset)
    offset += l.length
  }, size)
  while (offset < frames) next()
  assert.equal(offset, frames)
  assert(pcm.every(x => Number.isFinite(x) && Math.abs(x) < 1))
  return pcm
}

const current = open('#music=17-Signal-140014-1')
assert.equal(current.version, 17)
assert.deepEqual(current.events, prelude.events)
assert.deepEqual(current.map.sections.map(c => c.world), [0, 2, 3, 1, 5, 4, 0, 2])
assert.equal(open('#music=17-Signal-140014-4').map.sections[0].world, current.map.sections[0].world)
assert.notEqual(current.soundSeed, prelude.soundSeed)
roundTrip(current)
const edited17 = scoreFor({ ...current, plan })
roundTrip(edited17)
roundTrip(followingScore(edited17))
for (const id of ['Signal-140014-1', 'Tide-27-1', 'Ember-5-1']) {
  const piece = open('#music=17-' + id)
  const mix = firstBar(piece)
  assert.deepEqual(mix, firstBar(piece, '', 1373))
  assert(mix.some(x => Math.abs(x) > 0.02))
  const before = firstBar(open('#music=15-' + id))
  assert(mix.some((x, i) => Math.abs(x - before[i]) > 0.01))
  const sum = new Float32Array(mix.length)
  for (const part of ['pads', 'melody', 'bass', 'drums']) {
    const stem = firstBar(piece, part)
    for (let i = 0; i < sum.length; i++) sum[i] += stem[i]
  }
  assert(sum.every((x, i) => Math.abs(x - mix[i]) < 1 / 32768))
}
console.log('Replay, Homecoming, edits, scene routes, synthesis and stem checks passed.')
