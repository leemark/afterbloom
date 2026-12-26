# Inside the music engine

[Project overview](../README.md) · [User guide](user-guide.md) · [Developer guide](developer-guide.md)

Open the [Signal Prelude](https://leemark.github.io/afterbloom/#music=17-Signal-140014-1) and choose **Play music**. Listen to the first four bars on electric piano. At 1:12, the seven-note phrase returns over new harmony. Open [Homecoming](https://leemark.github.io/afterbloom/#music=17-Signal-140014-4) to hear it on felt piano. In uninterrupted playback, that return comes at 4:48.

The composer, instruments, scheduler and encoders all live in [index.html](../index.html). Search for the function names below.

## Reconstruct a movement

`readTake()` parses `#music=17-Signal-140014-1` into engine version 17, mood Signal, seed 140014 and zero-based movement index 0. `scoreFor()` builds the score from this recipe. The last number in the link counts from 1.

| Link | Composer | Renderer and instruments | MIDI |
| --- | --- | --- | --- |
| `#music=18-Grove-7-1` | `sessionPart` | `sessionEditor` on a stereo recording | Unavailable |
| [Sound and light · 17](https://leemark.github.io/afterbloom/#music=17-Signal-140014-1) | `compose15`, `scoreFromPlan`, `route17` | `render15`, `makeSynth15`, `makeAir17` | `midi15` |
| [Phase 15](https://leemark.github.io/afterbloom/#music=15-Signal-140014-1) | `compose15` via `scoreFromPlan` | `render15`, `makeSynth15` | `midi15` |
| [Phase 14](https://leemark.github.io/afterbloom/#music=Signal-140014-1) | `makeMovement` | `renderBloom`, `makeBloomSynth` | `bloomMidi` |

The unversioned example opens in G minor with E♭maj9. Its first chorus at 0:24 returns at 1:12. Keep this path intact when changing the new generator. Seemingly small edits to random draws or synth envelopes can change what an existing link plays. A WAV preserves the rendered audio.

## Replay a recorded mix

Grove, Hush, Velvet and Lumen each have two original recordings generated with Sound. For each movement, `sessionPart()` selects one take and arranges eight passages. A seed, movement number, slider values and kept clip determine the decisions. The movement stays within one take to preserve tuning and room sound. The next movement normally switches takes. A kept clip selects its original take.

The `passages` table stores time offsets, titles, levels and waveform peaks for each take. Keep the recordings and these tables together to preserve replay. The `x` suffix on a preset stores the take and clip indices. Version 18 links reject other moods and out-of-range clip indices. Local replay IDs omit the file path.

Each passage spans four bars in Grove, Velvet and Lumen. Hush uses 12-second passages and three-second edit intervals internally. Its waveform, clock and diagnostics show no tempo. Adjacent passages from the original performance play continuously. At a cut, `sessionEditor` blends the outgoing recording over the incoming one on the existing timeline. A level difference above 3 dB gradually extends the fade. The equal-power curve compensates for correlated audio to limit a swell when similar sounds overlap. The editor also smooths changes to level, tone and stereo width.

| Mood | Passage fade | Movement fade | Maximum for either |
| --- | ---: | ---: | ---: |
| Grove | 0.50 s | 1.15 s | 1.92 s |
| Hush | 3.80 s | 5.20 s | 5.70 s |
| Velvet | 0.84 s | 1.60 s | 2.40 s |
| Lumen | 0.42 s | 0.92 s | 2.04 s |

If a take has too little audio past the cut, the editor blends into an earlier bar of the same take before reaching the end. Hush uses a six-second offset. The next movement retains the previous score and decoded source so that rebuilding a buffer during an edit reproduces the overlap. A cold start fades in. WAV export uses the same edit plan with the movement’s own ending as the lead into its first frame. This keeps the file length fixed and lets it loop without a fade to silence.

During playback, **Replay**, **New mix** and switches between these four moods wait for the incoming take to load while the old mix continues. Web Audio gain ramps crossfade the two mixes for up to 0.78 seconds, or 1.45 seconds when entering Hush.

The sections below describe the note-based path for Signal, Tide and Ember.

## Compose a piece

`compose15(mood, seed, index, controls, pin)` uses separate deterministic random streams for structure, melody, harmony and performance. Given the seed and movement index, it can recover the piece's main idea directly. Each movement has eight four-bar sections in 4/4 and lasts `128 * 60 / bpm` seconds.

| Movement | Role | Signal 140014 |
| --- | --- | --- |
| Prelude | Introduce the home melody and an answer | E♭ Dorian |
| Departure | Move to a related mode and change the lead | A♭ Mixolydian |
| Interlude | Explore a nearby key with more room for quiet passages | B Lydian |
| Homecoming | Bring back the opening idea in the original key | E♭ Dorian |

The four-movement cycle continues with new variations. The composer scores candidate chords against melodic accents and the previous harmony. It considers suspended chords, extensions and borrowed colors. A voicing search tries different octaves, balancing small movements with wider intervals in the low register. Some chords last two bars.

Signal at 80 BPM leans into broken beats. Tide at 66 BPM often omits the drop entirely. Ember at 98 BPM puts bass notes between kicks. Two related kick patterns, delayed offbeats, quiet snare pickups, small timing changes and fills give the players distinct rhythms. The composer plans the bass alongside the kick and can approach the next chord early.

### Inspect the melody with Node.js

Run this from the root of a trusted checkout. It executes the isolated composer with default settings, without opening a browser or initializing audio.

```sh
node <<'NODE'
const { readFileSync } = require('node:fs')
const { runInNewContext } = require('node:vm')
const assert = require('node:assert/strict')
const html = readFileSync('index.html', 'utf8')
const start = html.indexOf('function compose15(')
const end = html.indexOf('function makeSynth15(', start)
assert(start >= 0 && end > start, 'Check the composer boundaries')
const compose = runInNewContext(html.slice(start, end) + '\ncompose15')
const pieces = [0, 1, 2, 3].map(i => compose('Signal', 140014, i))
const opening = s => s.events.filter(e => e.phrase && e.beat < 16)
console.table(pieces.map(s => ({
  arc: s.arc, key: s.key, lead: opening(s)[0].voice,
  melody: opening(s).map(e => e.note).join(' ')
})))
const line = s => opening(s).map(e => [e.beat, e.note])
assert.equal(pieces[0].map.duration, 96)
assert.equal(opening(pieces[0]).length, 7)
assert.deepEqual(line(pieces[0]), line(pieces[3]))
assert.notEqual(opening(pieces[0])[0].voice, opening(pieces[3])[0].voice)
NODE
```

The first and fourth rows should both show MIDI pitches `66 68 73 72 68 63 66`. The assertions compare note times as well as pitches.

## Follow the score

| Field | Meaning |
| --- | --- |
| `events[]` | Sorted note and texture events. `beat` counts quarter notes from movement start. **`dur` is in seconds.** `voice` selects the instrument, `note` gives MIDI pitch, `vel` sets normalized velocity and `pan` runs from −1 to 1. |
| `phrases[]` | One melodic idea per section. `notes` holds pitches, `times` gives beat offsets within the section and `root` identifies the tonal center. Lead events carry `phrase: true`. |
| `chords`, `map.curve` | One chord label per bar and one planned energy value per beat. |
| `map.sections[]` | Start and end in seconds, title, function, theme, return flag and visual cues. `map.peak` is the drop section or `null`. |
| `plan`, `previous` | Current movement edits and any extra settings needed to reconstruct the preceding audio. |

`musicClock()` tracks the movement in seconds. The music panel follows the current chord and four-bar phrase. With **Follow musical structure** active in Journey, `scorePlan()` and `followMap()` use section timing to anticipate changes while the analyser follows the actual sound.

### Perform and replay edits

Energy controls drum activity and intensity. Complexity changes note density. Unpredictability (`surprise`) affects rhythmic, harmonic and melodic variation. Memory changes how often themes recur. Warmth and Space act in the synth through saturation, filtering, delay and reverb.

**Keep this phrase** saves the lead of the current four-bar section. A new piece opens with its pitches and timing. Later sections can adapt the phrase to another mode or omit selected notes.

`commitChanges()` selects an upcoming bar boundary. `scoreFromPlan()` combines event ranges from each preset. A worker prepares the replacement while the existing schedule keeps playing. `musicHash()` can append a base-36 edit plan and preceding settings with `~` separators. Each entry carries the starting bar, six percentages and an optional phrase with 96 ticks per beat.

## Give each piece a soundscape

The number in a link selects an audio engine. New links use **17**. The visual changes from roadmap item 19 share the same release. A replay preserves the notes and sound design. The frame clock, detail settings and gestures can change how it looks.

`route17()` runs once after the score has been assembled. It combines a mood constant with the sound seed to distinguish the instruments, then chooses worlds using the piece seed and the section roles. Prelude and Homecoming share the same opening world. During playback, `journeyRoute()` can show Iris, Starling or Mirage on inner passages without changing the stored score or sound seed. The renderer carries the preceding movement’s sound seed into its warmup.

`makeSynth15()` keeps a note's voicing for its whole lifetime. In version 17 the movement seed changes the string detuning, piano attack, pluck damping, bass overtones and drum tone. It also enables `makeAir17()` for the stereo mix and the Pads stem. This second synthesizer has its own random sequence. It receives all the same timestamped events, including lead notes when rendering Pads alone.

- **Tide** combines filtered noise, low thunder, drifting chord tones and delayed drops tuned to the melody.
- **Ember** couples short crackles to ringing pairs of slightly detuned tones. Some phrases get another strike across the stereo field.
- **Signal** bends the pitch of held tones and plays small synthesized electric piano fragments in reverse.

The field enters before pad coloration, kick ducking and room processing. Its bar seed resets while active sounds continue. Early reflections feed back across unequal delays, with Warmth controlling the filter and Space controlling the returns. The field travels with the Pads WAV and has no separate MIDI part.

## Render and export

`render15()` calculates bar edges in integer samples at 44,100 Hz. It warms up to eight preceding bars to reconstruct sustained voices and effects at edits and movement transitions. `makeSynth15()` reseeds note randomness per bar, smooths mix changes and keeps envelopes and effects between blocks. Kick events briefly lower the other parts. The renderer dips the mix before a planned peak.

`armBuffer()` schedules stereo audio against `AudioContext.currentTime`. The AudioWorklet detects attacks. If the render worker fails during playback, `prepareMusic()` can render smaller blocks on the main thread.

`saveMusic()` exports the entire current movement. The worker writes stereo 16-bit PCM WAV files with short edge fades. The ZIP combines four aligned WAVs and a type 1 MIDI file at 480 ticks per quarter note. Standalone MIDI runs on the main thread.

| WAV stem | MIDI parts and channels, counted from 1 |
| --- | --- |
| Pads | Pads 1, Swell 5, Clouds 8, Strings 9. Rain, wind and crackle are audio only. |
| Melody | Keys 2, Bells 3, Felt piano 6, Electric piano 7, Pluck 11 |
| Bass | Bass 4 |
| Drums | Drums 10, kick 36, snare 38, hat 42 |

Solo passes retain the full event sequence for note randomness and kick ducking. Peak softening and PCM rounding can leave small differences when summing stems. MIDI includes active parts and tempo. The receiving instruments supply their own timbres.
