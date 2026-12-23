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
const { readTake, musicHash, scoreFor, followingScore } = Function('window',
  html.slice(start, end) + '\nreturn { readTake, musicHash, scoreFor, followingScore }'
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
console.log('Music checks passed for legacy replay, Homecoming, edits and phrase capture.')
