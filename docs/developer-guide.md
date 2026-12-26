# Afterbloom developer guide

[Project overview](../README.md) · [User guide](user-guide.md) · [Music engine guide](music-engine.md)

Afterbloom is a static browser app. [`index.html`](../index.html) contains the UI, Canvas 2D renderer, Web Audio engine, worker code, hand tracker and test image. Serve it alongside the eight MP3s in [`audio/`](../audio/). The web version needs no build step or application server.

## Run a local copy

From a terminal with Git and Python 3, run the following commands.

```sh
git clone https://github.com/leemark/afterbloom.git
cd afterbloom
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/) in a recent Chrome browser and click **Play music**. Press **D** to inspect the detector. For a repeatable input, load [the Signal Prelude](http://127.0.0.1:8000/#music=17-Signal-140014-1) and click **Play music**. It opens in E♭ Dorian at 80 BPM, lasts 96 seconds and reaches the drop at 1:00. The [Phase 14 reference](http://127.0.0.1:8000/#music=Signal-140014-1) uses the same seed and starts in G minor. The music is reproducible. Frame timing, gestures and visual settings can change the picture.

Use loopback or HTTPS for microphone, camera and AudioWorklet testing. A plain HTTP address on another device can lose these capabilities. Stop the local server with Ctrl+C.

For offline playback, run `python3 tools/pack-offline.py` from the repository root. It embeds all eight recordings in `Afterbloom.html`. Double-click that file to test offline playback, including **Copy ID**. Serve the web version over HTTP or HTTPS so the browser can fetch the MP3s.

## Find the code

Open `index.html` in an editor that handles long lines. Search for the symbols below. The executable code is one classic `<script>` before five large `application/octet-stream` blocks. Avoid formatting the whole document. Even a small rewrite of the encoded assets can make a diff hard to review.

| Area | Start here | What it owns |
| --- | --- | --- |
| Layout and controls | `<style>`, `#composer`, `#conduct`, `#diagnostics`, `#panel` | Responsive controls, keyboard focus targets and panels |
| Startup and input | `configureHands`, `configureMusic`, `wireMusic`, `document.onkeydown` | Gesture bindings, visual settings, composer controls and shortcuts respectively |
| Audio sources | `init`, `start`, `stop`, `useMic`, `loadFile`, `switchMusic` | Source selection, permissions, playback and teardown |
| Score and replay | `readTake`, `scoreFor`, `scoreFromPlan`, `compose15`, `followingScore`, `musicHash` | Link format, melodic development and edits across movements |
| Recorded moods | `sessions`, `passages`, `sessionPart`, `openReel`, `sessionEditor`, `queueSession`, `exportSession` | Source takes, edit decisions, crossfades, playback and WAV export |
| Live controls | `wireShape`, `changeSettings`, `commitChanges`, `shapeUI` | Slider input, phrase capture, bar changes and feedback |
| Sound and exports | `makeAir17`, `makeSynth15`, `render15`, `prepareMusic`, `saveMusic`, `midi15` | Instruments, scheduled buffers, WAV, stems and MIDI |
| Phase 14 compatibility | `makeMovement`, `makeBloomSynth`, `renderBloom`, `bloomMidi` | Original score and sound for unversioned links |
| Live analysis | `Onset`, `analyse`, `readSpectrum`, `SpectrumStory` | Attacks, band levels and changing spectral features |
| Musical context | `MusicalMemory`, `PulseClock`, `PassageBook` | Rolling summaries, pulse estimate and recurring passages |
| Cue maps | `mapTrack`, `prepareCues`, `activePlan`, `scorePlan` | File analysis, world assignments and anticipation of upcoming cues |
| Instrument lighting | `route17`, `readEnsemble`, `sceneColors`, `playLights` | Seeded world order, instrument envelopes, geometry, trails and sparks |
| Visuals | `loop`, `paint`, `drawForms`, `paintWorlds` | Animation, composition, morphing surfaces and world transitions |
| Conductor | `startCamera`, `handWorker`, `receiveFrame`, `reactHands`, `advanceHands` | Capture, landmarks, gesture interpretation and smoothing |
| Performance | `stats`, `report`, `adapt`, `cameraBudget` | Timing, diagnostics and adaptive rendering and tracking |

One naming trap is that `mode` selects music or file playback. A live mic temporarily takes precedence via `asking` and `stream`. Separately, `visualMode` selects what gets drawn. The `generative` flag covers the Generative visual, Journey and individual worlds. A generated score can play under any of them or under Classic or Expressive.

## Follow a sound through the app

```mermaid
flowchart TD
    Score[Generated buffers] --> Gain[Performance gain]
    Gain --> Mix[Playback analyser]
    File[Local audio file] --> Mix
    Mix --> Volume[Master volume]
    Volume --> Output[Speakers]
    Mic[Microphone] --> Trim[Mic gain]
    Trim --> Live[Mic analyser]
    Mix --> Hits[Onset detection]
    Trim --> Hits
    Live --> Spectrum[Spectrum analysis]
    Mix --> Spectrum
    Hits --> Canvas[Visual response]
    Spectrum --> Canvas
```

The diagram shows the available paths. The detector and spectrum reader each follow one active source at a time.

1. **Create the graph on demand.** A playback or mic action calls `init()` and resumes the shared `AudioContext`. Generated buffers feed a performance gain node. A local file feeds a media element source. Both paths join at analyser `an`, then pass through `master` to the speakers. The volume control sits downstream of analysis, so turning the volume down preserves visual response.
2. **Keep the mic isolated.** `useMic()` connects the stream to `micGain` and `micAnalyser`. The detector taps `micGain` for mic input or `an` for playback. The worklet has zero outputs. Preserve this isolation when adding effects to avoid feedback. The mic trim affects analysis.
3. **Catch attacks quickly.** `attachDetector()` starts waveform polling immediately. `loadDetector()` builds a processor from the same `Onset` class. It tries a Blob URL and then an inline data URL, reversing the order for local files. Only the first input block or hit confirms AudioWorklet operation. A load failure, processor error or three seconds without initial input leaves waveform detection active. Both paths call `registerHit()` without waiting for a tempo estimate.
4. **Measure the spectrum.** While playing, `analyse()` reads one 2,048-sample FFT analyser into `bins`. Attack and release smooth band levels. `readSpectrum()` reuses those bins at a lower cadence for brightness, flux, tonal content, pulse and passage memory. In world views, `listenBands()` and `moveVoices()` derive the `voices` values from the full mix. These estimates work with a single microphone, too.
5. **Draw the response.** `express()` combines reactive features, musical context and available cue data. `paint()` draws to the main 2D canvas. The Conductor preview uses its own overlay. Reduced motion initializes `still`, which allows audio and analysis to continue while the visual is frozen. Mark `dirty` when a settings change needs a redraw.

### Keep the clocks separate

| Source of time | Used for | Boundary to preserve |
| --- | --- | --- |
| Score beats | Note placement, harmony and MIDI | Convert through the movement BPM when scheduling sound or visual cues. |
| `ac.currentTime` in seconds | Scheduled generated audio | `armBuffer()` schedules against the transport origin. `musicClock()` subtracts the current movement's base from the bounded play position. |
| `song.currentTime` in seconds | Local file playback and seeking | `scoreClock()` selects this or `musicClock()`. Use it for cue lookup so slow frames cannot shift a drop. |
| Animation timestamp in milliseconds | Visual motion, smoothing and frame statistics | `loop()` converts the delta to seconds and caps it at 0.08. The visual speed control changes `t` independently of playback. |
| `performance.now()` in milliseconds | Input age, draw cost and hit timing | Compare timestamps from the same time base. Camera results include the original send timestamp. |

### Generated score and local files

For a fresh piece, `freshTake()` chooses a seed. For a link, `readTake()` restores the saved settings. `scoreFor()` routes unversioned links to `makeMovement()`. For versions 15 and 17, `scoreFromPlan()` assembles the notes and cues from one or more calls to `compose15()`. Each change starts at a bar. `followingScore()` carries the final settings forward and supplies the preceding audio context for sustained notes and effects.

All versions use the same transport, named `performance14`. When the listener edits a piece, `commitChanges()` asks for a replacement starting at a future bar. The existing audio stays scheduled until the first replacement buffer arrives. If the worker misses the cut, the scheduler tries again with more lead time. Keep the worker cancellation checks to prevent an old edit from overriding a new one.

For synthesized music, `prepareMusic()` renders stereo chunks in a worker and `advanceMusic()` retires played buffers and queues the next movement. Playback can recover with small main-thread blocks if a worker fails. Standalone MIDI export runs directly. Stereo WAV and the stems ZIP require a working render worker. See the [music engine guide](music-engine.md) for score construction, synthesis, replay and export details.

Version 18 identifies a recorded mix. `openReel()` fetches the selected take on demand, then decodes it locally with a 44.1 kHz `OfflineAudioContext`. For example, Grove uses `audio/Grove.mp3` and `audio/Grove2.mp3` for takes A and B. Each MP3 is about 1.3–2.1 MiB. It keeps up to two takes in memory. `sessionEditor()` reads the source and emits one stereo buffer per edit interval. `queueSession()` feeds the existing transport with a rolling window of about 12 seconds. `exportSession()` uses the same editor to render a stereo WAV on the main thread in short steps. It needs no worker.

With **Follow musical structure** enabled, `worldLooks` sets the tint and pace for each recorded mood. `lightWorld()` places the accents at projected anchors in each scene. The analyzer drives their intensity. Check the Stardust and phrase visibility controls when debugging a missing effect.

For files, `loadFile()` creates an object URL for playback. `scanTrack()` separately decodes a copy at 11,025 Hz, mixes it to mono and transfers the samples to a worker running `mapTrack()`. The worker returns an energy curve and estimated sections. `prepareCues()` gives recurring themes related world and color choices.

- **Play now** releases the initial wait early. Otherwise the wait ends when analysis finishes or after 1.8 seconds. Mapping can finish while playback continues.
- Files over 320 MiB or 30 minutes, a 45-second mapping timeout, a failed secondary decode or missing worker support fall back to live response. The browser still needs to support playback of the original file.
- `activePlan()` requires a generative visual and **Follow musical structure**. The generated score supplies its own map. A file also requires **Foresight** and a completed map. A live mic relies on past and present sound.
- `scorePlan()` looks ahead to the next section. In Journey, `followMap()` times the dissolve around its boundary. Without a usable plan, `moveWorld()` can choose scenes from live features and past passages. Holding a world suspends automatic travel.

### How a note lights a scene

In Journey and pinned worlds, `readEnsemble()` runs after `moveVoices()`. With musical structure enabled, it binary-searches the sorted score at `musicClock()` and reads the previous nine seconds at most. It follows bass, drums, melody and pads with separate attack and decay times. Seed and theme set three slowly moving geometry parameters and a hue offset. With microphone or file input, the same geometry responds to measured bands and musical memory.

`paintWorlds()` gives each active scene its own palette. After a scene writes its projected anchors, `playLights()` attaches the current lead trails and short drum accents to those positions. This happens inside each scene's fade. Keep the two layers independent and use `detail` to trim geometry on slower devices. The existing freeze and reduced-motion checks stop animation updates.

### Visual memory and musical cues

`advanceChapters()` runs after `moveWorld()`. It updates only the visible worlds, including both sides of a transition. `sceneStory(i)` exposes one state object per world. Sound time drives short responses. Integrated drift time drives the slower eclipse, camera pass, flock and petal cycles. Integrating the rate avoids a jump when the slider changes. Energy relative to a recent crest controls quiet passages. A swell or a strong arrival can trigger a single broad peak, with a cooldown between peaks.

The first 32 theme IDs fit in a per-world bit mask. A familiar theme can accelerate growth, bring back the color of earlier panes or bring the flock together. Leaving a world preserves growth, glass color and long motion. Re-entry clears short echoes and stale wake events. A full `clearStory()` or **Reset look** replaces the states. `clearStory(true)` preserves them. The history stays in memory for the performance and never enters a replay ID, audio buffer or export.

For scored playback, `readEnsemble()` builds a 12-bit mask from the active pad, cloud and string notes, using event durations in seconds. The rose window follows the circle of fifths. The most recent melodic pitch controls an extra highlight. For mixed audio, `heardPitches()` reuses the existing FFT and picks up to three strong local maxima when there is a tonal peak. This is a lighting cue. Harmonics can appear alongside fundamentals.

### World selection and motion

A `?world=` query selects a world by name on load. It accepts any entry in `worldNames`, ignoring case. Unrecognized names leave Journey active. The music fragment and export formats stay independent of this setting.

For scored playback, `followMap()` reads a separate visual route from `journeyRoute(score)`. The score keeps its six original world IDs. Each recorded mix assigns three inner passages to Iris, Mirage and Starling in order of increasing energy. Composed pieces reserve builds, drops and recurring passages for the original route. The selection rotates by seed and movement. A weak map caches the route for the life of the score map. With a local file, `prepareCues()` assigns worlds directly. Live input uses `pickWorld()` and a visited mask.

Iris projects curved ribs onto each petal. Starling uses the tangent of a moving flight path to bank the birds. Mirage samples the existing spectrum along a logarithmic frequency scale. Its opacity also depends on the transition progress so stacked dune silhouettes fade together. Each scene projects its landmarks into the shared anchor array for lighting and transitions.

In **Flow**, `weaveWorlds()` orders the world IDs and reverses the interpolation parameter for travel in the opposite direction. `crossSubjects()` draws eight specific pairings. These cover Magnetism and Mirage, Mycelium and Cathedral, Abyss and Cathedral, Abyss and Aurora, Cathedral and Aurora, Aurora and Cosmos, Cosmos and Mirage, and Iris and Starling. All other pairs use the existing projected strands. **Crossfade** skips both effects. World renderers handle the beat themselves. Classic, Expressive and Generative keep their existing rings.

## Conductor and local processing

**Test tracker** passes an embedded photo through the tracker without requesting camera permission. **Start camera** requests video only. `launchTracker()` starts a worker that inflates the embedded SDK, loader, WebAssembly and model with `DecompressionStream`. MediaPipe Hand Landmarker detects up to two hands. A GPU failure triggers a CPU retry.

`pickFrame()` allows one frame in flight and skips hidden or duplicate video frames. The worker mirrors landmark X coordinates. `receiveFrame()` treats live results older than 340 ms as missing hands. `reactHands()` maps the landmarks to controls and `advanceHands()` smooths them between samples. Keep the mirroring in one place. `cameraBudget()` adjusts the tracking rate separately from canvas quality.

The app processes files, sound and video locally. The URL fragment carries the mood, seed and movement number. Versions 15 and 17 can also encode the slider changes, a kept melody and settings for the preceding bars. The page does not upload media. Closing the Conductor panel leaves tracking available for performance. `stopCamera()` releases the tracks and worker, and `disposeMic()` releases the audio stream. Both have page-exit cleanup. Preserve the session checks around late permission grants.

The final `#licenses` block records asset sources and notices. Keep it with the embedded bundles. If deploying with a content security policy, test inline scripts and styles, Blob workers, worklet module URLs, local media URLs and WebAssembly under the actual policy.

## Change the app safely

- **Add a world.** Append its label and renderer to `worldNames`, `landscapes` and the visual selector. Preserve existing IDs. The visited mask and anchor storage follow the registry length. Update the site counts in `lightWorld()`, palette offsets in `sceneColors()`, note paths in `playLights()` and transition geometry in `strandPoint()`. Add weights in `pickWorld()` and `prepareCues()`, a form mapping for files and a role in `journeyRoute()`. Update the world tests and check portrait rendering.
- **Add a reactive feature.** Reuse `bins` or the existing story summaries. Keep onset processing small. Update the relevant reset path, settings, diagnostics and reduced-motion behavior. Check a quiet input as well as dense music.
- **Change a worker.** Several workers and the worklet are assembled with `Function.toString()`. They cannot see variables in the document scope. Include helpers in the generated source or pass data explicitly. A syntax check of the outer script alone cannot catch missing worker dependencies.
- **Change source switching.** Preserve the `pending` sequence check, `trackJob` identity, `performance14` identity and `activeCam` checks. An earlier decode, render, or permission result can arrive after the user switches sources. Stop obsolete tracks and nodes and release object URLs.

## Verify a change

With Node.js and Python 3 installed, run a syntax check from the repository root. It extracts only the executable script and leaves the file untouched.

```sh
python3 -c 'from pathlib import Path; print(Path("index.html").read_text().split("<script>", 1)[1].split("</script>", 1)[0])' | node --check
git diff --check
```

Run `node tests/worlds.cjs` to check the menu, direct links, reduced motion, navigation, visual routes, pitch masks, theme returns, reset behavior, all 72 directions and reversals of the eight choreographed pairings. The test runs the inline script with a mock canvas. Inspect frames in a browser for visual quality.

Run `node tests/sessions.cjs` to verify recorded mood links, MP3 files in `audio/`, passage choices, clip retention and base world coverage across 320 seeds.

With FFmpeg on your path, run `node tests/transitions.cjs` to check the stereo signal at passage changes, movement changes in both directions and WAV loop boundaries. The test also checks edits during a fade and cuts at the end of a recording.

Run `node tests/music.cjs` from a trusted checkout to check the three synthesized music link formats, the returning melody, edited replay, world routing and audio rendering. This test executes the score code from the HTML file. Use these browser checks for audio scheduling and the interface.

| Exercise | Expected result |
| --- | --- |
| Open the browser’s Network panel and start Grove on a fresh load | Only the current take downloads at first. Check that the next take loads before the movement changes. |
| Select each recorded mood, pause, resume and let a movement finish | Audio continues in the next movement. Check for a waveform, **Take A** or **Take B** and stereo WAV export. Hush shows **Beatless**. |
| Keep a clip and start a new mix | The clip opens the new mix. Replay the ID locally or the link on HTTPS. Check that choosing Signal restores MIDI and stem export. |
| Start the reference Signal link, pause, resume and replay | Resume keeps position. Replay restores the opening. Let it cross 1:36 and confirm movement 2 begins. |
| Open **Shape music**, change Energy while paused, then resume | The change lands on a bar. Replay restores the original setting until that bar. |
| Choose **Keep this phrase**, then **New piece** | A different arrangement opens with the saved melody. Test **Release phrase** and a copied link in another tab. |
| Start the Phase 14 reference, then choose **New piece** | The original movement starts on E♭maj9. The six live sliders appear with the new piece. |
| Switch moods, export, then choose **New piece** | Tempo and score update. Exports match the selected movement. Stale download links disappear. |
| Load a local track, seek and toggle Foresight | Playback follows the seek and cues resynchronize. Switching files during analysis cannot restore the previous map. |
| Switch profiles and worlds, hold Journey, freeze and resume | Visual changes leave the transport running. Check narrow layouts and keyboard access too. |
| Run **Test tracker**, then end the test | The fixture reports two hands without opening a camera. With permission, also check tracking loss, recovery and device shutdown. |
| Test mic denial and cancellation, then a permitted input | The page recovers from denial. A live mic drives the meters without speaker monitoring. Stopping releases the device. |
| Open **Diagnostics** during playback | Check the active detector, sample rate and hit counter. If Waveform persists, inspect the displayed reason and retry where available. |

**Frame p95** measures intervals between painted frames. **Draw time** measures main-thread work issuing drawing commands. **Hit to draw** starts when the main thread receives a detection and ends just before drawing. It excludes capture, device output and display latency. Compare the same passage and detail level across runs because Adaptive can reduce resolution under load. After sustained rates below 23 fps at Light detail, Adaptive can lower the canvas pixel budget further. Manual detail settings override this fallback. At low frame rates, scene clocks accept up to half a second per frame. Detector and gesture filters retain an 80 ms limit. Returning to a visible tab resets the frame timestamp.

## Publish

GitHub Pages serves the repository root on `main` at [leemark.github.io/afterbloom](https://leemark.github.io/afterbloom/). A push or merge to that branch triggers publication. Review the diff before merging. Verify that all eight MP3s are present with the exact filenames used by the app. Keep the generated offline file out of the deployment. Check the Pages deployment for the expected commit in [Actions](https://github.com/leemark/afterbloom/actions), then repeat the affected checks on the public HTTPS page. A [public replay link](https://leemark.github.io/afterbloom/#music=17-Signal-140014-1) makes it easy to compare the same passage locally and after deployment.
