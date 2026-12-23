# Inside the music engine

[Project overview](../README.md) · [User guide](user-guide.md) · [Developer guide](developer-guide.md)

The best way to trace Phase 14 is to follow one [Signal movement](https://leemark.github.io/afterbloom/#music=Signal-140014-1) through the functions in [index.html](../index.html). The composer writes a score before playback. The synthesizer, visuals, note display and exports read different parts of that same score.

## From a link to a score

The fragment `#music=Signal-140014-1` asks for the first movement of a piece in the Signal mood. `readTake()` converts the one-based movement number to a zero-based index. After a playback gesture, `beginMusic()` calls `makeMovement('Signal', 140014, 0)`.

For a fresh piece, `newSeed()` picks an unsigned 32-bit integer. The composer uses two deterministic streams.

- The **piece** stream derives a home note and a five-note melodic idea from the seed. The tonal center can shift with the movement index.
- The **movement** stream uses `soundSeed`, derived from the seed and index, to choose progressions, rhythms and performance details. The synth also uses this value for note phases and noise. You can start at a later movement without generating the earlier ones.

The link stores no audio, visual settings, playback offset or engine version. Changing the order of random draws, a voicing rule or a synth envelope can change an existing link. Preserve the current interpretation of unversioned links when introducing a new generator. Use a WAV for an archival recording.

### What the score contains

| Field | Meaning and units | Main readers |
| --- | --- | --- |
| `mood`, `seed`, `index`, `soundSeed` | Piece identity, movement index and render seed | Replay, scheduler, synth |
| `key`, `bpm`, `bars`, `chords` | Display key, quarter notes per minute, bar count and one chord label per bar | Music panel and exporters |
| `events[]` | Time-ordered notes. `beat` is an absolute quarter-note offset within the movement. **`dur` is in seconds.** `note` is a MIDI pitch number, `vel` is normalized velocity and `pan` ranges from −1 to +1. `voice` selects the instrument. | Synth, MIDI and note display |
| `map.duration`, `map.curve` | Duration in seconds and a planned energy value for each beat | Renderer, transport and visual anticipation |
| `map.sections[]` | Start and end in seconds, display title, structural kind, theme, return flag, world, color, orientation, form, energy and impact | `scorePlan()`, `followMap()` and UI |
| `map.peak` | The section whose internal kind is `Drop`, even when its title is High tide or Ignition | Pre-drop volume dip in `renderBloom()` |

Each movement has 32 bars of 4/4. Its length in seconds is `bars * 4 * 60 / bpm`. Eight four-bar sections follow one of five orders. The composer chooses chord progressions in natural minor and compares alternative voicings to minimize movement between adjacent chords. The chorus saves its melody in `hook` for the return. Listen for the same keys and a denser bell part at 0:24 and 1:12 in the example.

| Mood | Tempo | Arrangement |
| --- | ---: | --- |
| Signal | 80 BPM | Broken kick rhythm, bass following the kick, a half-time snare at the drop |
| Tide | 66 BPM | Longer pad releases, fewer notes in the hook, sparse drums and a wetter mix |
| Ember | 98 BPM | Four-on-the-floor chorus and drop, offbeat bass and stronger kick ducking |

## Inspect the example without a browser

Run this from the root of a trusted checkout with Node.js. It extracts only the composer function. No audio device, camera, installation or build is needed.

```sh
node <<'NODE'
const { readFileSync } = require('node:fs')
const { runInNewContext } = require('node:vm')
const assert = require('node:assert/strict')
const html = readFileSync('index.html', 'utf8')
const start = html.indexOf('function makeMovement(')
const end = html.indexOf('function makeBloomSynth(', start)
assert(start >= 0 && end > start, 'Check the composer boundaries')
const compose = runInNewContext(html.slice(start, end) + '\nmakeMovement')
const s = compose('Signal', 140014, 0)
console.table(s.map.sections.map(({ start, title, returning }) =>
  ({ seconds: start, title, returning })))
assert.equal(s.key, 'G minor')
assert.equal(s.bpm, 80)
assert.equal(s.map.duration, 96)
assert.equal(s.map.peak.start, 60)
assert.equal(s.chords[0], 'E♭maj9')
assert.equal(s.events.length, 710)
const keys = beat => s.events
  .filter(e => e.voice === 'keys' && e.beat >= beat && e.beat < beat + 16)
  .map(e => e.note)
assert.equal(keys(32).length, 20)
assert.deepEqual(keys(32), keys(96))
NODE
```

The table should show the first chorus at 24 seconds and its return at 72 seconds. At 80 BPM those starts are beats 32 and 96. The assertions compare all 20 keyboard pitches across the two passages. This checks musical structure. Listen separately for unwanted clicks, abrupt level changes and timing issues.

## From notes to playback

1. **Schedule the render.** `prepareMusic()` passes the score to `synthWorker()`. The worker runs `bloomRenderJob()` in listen mode. `renderBloom()` converts each event to a sample position with `round(beat * 44100 * 60 / bpm)`. It passes a block-relative offset called `at` to the synth.
2. **Make the sound.** `makeBloomSynth()` keeps oscillator phases, envelopes, filtered noise and effects between blocks. Detuned oscillators make pads. Keys and bells use a bright attack that decays into a softer tone. Pitched oscillators and noise make the drums. All instrument sounds are synthesized locally.
3. **Mix the parts.** The melody feeds a stereo dotted-eighth delay. Pads, melody and some drums feed a diffuse reverb. Kick events briefly lower the other parts and effects. The output stage removes DC and softens exceptional peaks. `renderBloom()` adds a short fade-in, a dip before the peak and a 1.96-second fade at the end.
4. **Schedule audio.** The worker sends two seconds first, then blocks of up to four seconds. `armBuffer()` schedules stereo buffers against `ac.currentTime`. The audio device may run at a different rate. The browser handles resampling. The AudioWorklet detects attacks in the resulting signal.
5. **Keep the picture in sync.** `musicClock()` gives elapsed seconds within the current movement. `musicUI()` uses this time to show the chord and four-bar note display. `activePlan()` supplies the score map when the visual mode and structure settings allow it. Journey can start a transition before a downbeat while live spectrum measurements still control the details.

### Pause, recovery and handoff

`performance14.parts[0]` holds the current movement. `advanceMusic()` releases played buffers and prepares a second movement once the current one has been scheduled in full and has under 18 seconds left. It advances the queue at the sample-rounded boundary. Each movement starts a new synth with fresh effect buffers.

Pause keeps the play position and unplayed buffers. Resume schedules from the correct offset. After an underrun, `armBuffer()` moves the time origin forward so the next unplayed sample survives. If the worker fails, the nested `recover()` function inside `prepareMusic()` renders 4,410-frame blocks on the main thread and skips already delivered audio. This fallback applies to listening only.

## What export preserves

`saveMusic()` takes the current score when Export is pressed. Each format covers the full movement, independent of playback position, speaker volume and visual settings. The base filename includes mood, seed, one-based movement number and tempo.

| Output | Implementation | Contents |
| --- | --- | --- |
| Stereo WAV | Worker → `renderBloom()` → `bloomWav()` | 44,100 Hz, stereo, 16-bit PCM |
| Multitrack MIDI | `bloomMidi()` on the main thread | Standard MIDI File type 1, 480 ticks per quarter note, tempo and 4/4 time signature |
| Stems ZIP | Worker renders four solo passes, then `bloomZip()` | Four aligned stereo WAVs with effects and one multitrack MIDI file |

| WAV group | Synth voices | MIDI tracks and channels, numbered from 1 |
| --- | --- | --- |
| Pads | `pad`, `wash` | Pads 1, Swell 5 |
| Melody | `keys`, `bell` | Keys 2, Bells 3 |
| Bass | `bass` | Bass 4 |
| Drums | `kick`, `snare`, `hat` | Drums 10, notes 36, 38 and 42 |

Every solo pass advances the note random sequence for **all** events. Kick events still drive ducking when the drum sound is muted. Filtering out unwanted events before synthesis would change both the sound and the timing of the ducking. Rounding and peak softening can leave a small difference when summing stems against the stereo mix.

MIDI includes only active parts. The encoder merges duplicate attacks on the same pitch, ends overlaps before retriggering and assigns one velocity-weighted pan per melodic track. The receiving instrument supplies the sound. Use the stems to keep Afterbloom's timbre, effects and mix.

## When editing the generator

- **New mood.** Check the panel labels, `tempos`, `wireMusic()`, `musicUI()`, `readTake()`, `makeMovement()` and `makeBloomSynth()`. Test a fresh piece, its copied link and the next movement.
- **New voice.** Update composition, synthesis, stem grouping, MIDI routing and `showNotes()`. Check both solo and mixed renders. A helper used inside the render worker must be included by `synthWorker()`.
- **Different phrase lengths.** Check the four-bar assumptions in `showNotes()` and `musicUI()`, the 32-bar export label and 128-beat progress calculation. If a movement can skip the drop, handle a missing `map.peak` in the audio renderer.
- **Transport or DSP changes.** Compare the same movement during playback, after pause and resume, and after export. The example should produce 4,233,600 stereo frames per WAV. Check the changeover to movement 2, cancellation mid-export and switching sources while work is pending.
