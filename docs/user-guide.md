# Playing Afterbloom

[Open Afterbloom](https://leemark.github.io/afterbloom/) · [Project overview](../README.md) · [Developer guide](developer-guide.md)

Afterbloom turns sound into moving light. It can compose music in your browser, play a track from your device, or listen to a live performance. A camera is optional and lets you shape the visuals with your hands.

[Music and replay](#make-a-piece-and-keep-a-favorite) · [Shape music](#shape-music) · [Keep a phrase](#keep-a-phrase) · [Export](#export-to-a-music-editor) · [Files and mic](#use-your-own-sound) · [Visuals](#direct-the-visuals) · [Hand gestures](#perform-with-your-hands) · [Troubleshooting](#troubleshooting) · [Shortcuts](#keyboard-reference)

## Your first minute

1. Choose **Play music**. Leave the two menus on **Journey** and **Fluid** to start.
2. Open **Signal** beside Pause, or press **S**. Watch the moving line cross four bars of notes. The panel shows the key, chord, passage, current bar, elapsed time and movement duration.
3. Press **S** again to close the panel. When you see a world you like, choose **Hold**. The scene keeps responding to the music. Choose **Resume** beside the world name to continue the journey.
4. Press **H** for an unobstructed view. Tap the scene or press **H** again to bring the controls back.

For a repeatable listening session with the new instruments, open [Signal, movement 1](https://leemark.github.io/afterbloom/#music=17-Signal-140014-1) and choose **Play music**. Listen for the opening melody, then leave the music running through movement 4 to hear it come home.

The website loads each recording as needed. For offline use, double-click `Afterbloom.html`, which includes all eight recordings. To make this file from a [local copy of the repository](developer-guide.md#run-a-local-copy), run `python3 tools/pack-offline.py` in the project folder. Use the hosted site if your browser restricts microphone or camera access on local files.

## Make a piece and keep a favorite

Open the music panel with **S** or the button beside playback. It can appear as the current mood, **Music**, or a musical note on small screens.

| Mood | Tempo | One movement | What to listen for |
| --- | ---: | ---: | --- |
| Signal | 80 BPM | 1:36 | Warm keys, drifting chords and a broken beat |
| Tide | 66 BPM | About 1:56 | Spacious pads, glassy bells and a slow pulse |
| Ember | 98 BPM | About 1:18 | Dark synths, syncopated bass and crisp hi-hats |
| Grove | 96 BPM | 1:20 | Kalimba, woody mallets and interlocking drums |
| Hush | Beatless | 1:36 | Glassy swells and bowed strings |
| Velvet | 72 BPM | About 1:47 | Brushed rhythms, soft electric piano and bass |
| Lumen | 112 BPM | About 1:09 | Bright arpeggios and a rising dance pulse |

### Remix Grove, Hush, Velvet or Lumen

The second row uses two original stereo recordings per mood. Each movement draws eight passages from one recording. The waveform shows the current passage and **Take A** or **Take B** identifies the source. You may hear familiar passages in another order. Hush shows elapsed time and passages so you can follow the swells without counting beats.

Passages blend into one another, with longer fades when the volume changes more sharply. At the end of a movement, the next take fades in over the outgoing one. During playback, **Replay**, **New mix** and switches between these four moods also crossfade.

1. Choose a mood. Press **Play music** if playback is stopped. With **Follow musical structure** on, look for Grove’s fireflies, Hush’s pearl crescents, Velvet’s warm rain or Lumen’s golden rays.
2. Open **Shape mix**. Energy changes the level and favors quieter or stronger passages. Complexity changes detail and how closely the mix follows the recording. Warmth changes the tone and Space changes stereo width. Raise Unpredictability to vary the order or Memory to hear the opening again.
3. Choose **Keep this clip** while a passage you like is playing. **New mix** opens with it. Choose **Release clip** to let the next mix start freely. Switching to a different mood clears the clip.
4. Use **Replay** to start the movement again. On the website, **Copy link** saves the mix and its edits. When using the offline file, choose **Copy ID**. Paste the ID starting with `#music=` after the file address in the browser, replacing any previous ID. Press Enter and then **Play music**.
5. **Export WAV** saves the full stereo mix at its original length. To repeat it in Ableton Live, set the loop to the entire file. The opening already blends in the end of that movement. The source recordings have no separate instrument tracks or MIDI.

### Compose with Signal, Tide or Ember

Listen on headphones for the sounds between notes. In [Tide](https://leemark.github.io/afterbloom/#music=17-Tide-27-1), slow waves overlap and small, pitched drops answer the melody. Some passages carry a low roll of thunder. [Ember](https://leemark.github.io/afterbloom/#music=17-Ember-5-1) adds soft crackles and little metallic echoes. [Signal](https://leemark.github.io/afterbloom/#music=17-Signal-140014-1) has the pitch drift of worn tape and brief, reversed piano tones. Afterbloom synthesizes all of this on your device. Try raising **Space** and lowering **Warmth** to hear more of the reflections.

Each **32-bar movement** has eight four-bar passages. The note display shows one passage at a time. A ↺ beside a passage marks a returning theme. At the end of each movement the next begins automatically.

A piece follows a repeating four-movement arc. **Prelude** introduces a melody. **Departure** changes its surroundings. **Interlude** leaves more room between phrases. **Homecoming** brings the opening idea back. You might hear an electric piano give way to a felt piano, or a plucked string answer a bell. Listen for chords that linger, a change of key or mode, quiet ghost notes on the drums and moments when the rhythm drops out entirely.

| To do this | Use this control |
| --- | --- |
| Take a break without losing your place | **Pause**, then **Resume** in the playback bar |
| Hear the current movement from its first bar, including your edits | **Replay** in the music panel |
| Start a new arrangement in the same mood | **New piece**. If you kept a phrase, the new arrangement opens with it. |
| Change tempo and instrumentation | Choose a different mood. This starts a new composition during playback. |
| Keep or share a movement | Choose **Copy link** while that movement is current. If a link field appears, copy the selected text manually. |

**Save a favorite before switching sources, starting another piece or letting the movement end.** A replay link carries the mood, the seed that recreates the piece, the movement number, your starting settings and the changes you made along the way. Opening the link starts at the beginning of that movement and waits for Play. Visual settings and gestures stay local. For an audio recording you can keep across future updates, export a WAV.

Older links keep their sound. [The original Signal in G minor](https://leemark.github.io/afterbloom/#music=Signal-140014-1) uses the Phase 14 instruments and controls. [The Phase 15 Prelude](https://leemark.github.io/afterbloom/#music=15-Signal-140014-1) keeps its six sliders. Both use the updated visuals. To hear the new soundscapes, choose **Play music**, press **S** and choose **New piece**.

### Shape music

Press **S** and expand **Shape music**. Set the sliders before playing, or change them live. Each ranges from **0% to 100%** and starts at **50%** on a fresh visit. **Reset sliders** brings all six back to 50%.

| Slider | Toward 0% | Toward 100% |
| --- | --- | --- |
| Energy | A quieter, sparser pulse | More drive and stronger accents |
| Complexity | Fewer notes and longer chords | Denser phrases and more intricate accompaniment |
| Warmth | Clear, bright attacks | Rounder tone and tape-like saturation |
| Unpredictability | Familiar chord and melody choices | More unexpected turns and borrowed chords |
| Space | A close, intimate sound | Longer echoes and a deeper sense of distance |
| Memory | More new melodic ideas | More frequent returns to familiar ideas |

Live changes fall on an upcoming bar. Watch for **Changes at bar …** below the sliders. A late change can land at the start of the next movement. The controls for replay, sharing and export may briefly dim while Afterbloom prepares the change. Let the new bar play before saving the performance. When you replay it, the sliders follow the changes you made.

### Keep a phrase

Choose **Keep this phrase** while a four-bar passage you like is on the display. Afterbloom keeps the melody's notes and rhythm. The chords, drum part, sound of the instrument and effects can all change around them. No audio sample is recorded.

- Choose **New piece** to hear the idea open a different arrangement.
- Switch between Signal, Tide and Ember to hear the phrase at a new tempo. Moving to a recorded mood clears it.
- Choose **Release phrase** to let the music develop freely again. This is separate from **Reset sliders**.

**Try a quiet opening that grows into a groove**

1. Pick **Tide**. Set Energy to **20%**, Space to **75%** and Memory to **70%**. Start playback if needed.
2. Wait for a short figure you can hum. Choose **Keep this phrase**, then listen through the next passage.
3. Choose **Copy link** if you want to revisit that performance. Switch to **Signal** and listen for the same idea at 80 BPM.
4. Raise Energy to **65%**. Let the new pulse settle for four bars. Turn Space down to **35%** and notice how the melody moves closer.
5. Choose **Release phrase** and raise Unpredictability to **65%**. Let the harmony wander, then save a link while the movement is still playing.

### Export to a music editor

For Grove, Hush, Velvet and Lumen, press **S** and choose **Export WAV**.

For Signal, Tide and Ember, press **S**, check the movement number above the format menu, pick a format and choose **Export**. The export covers the full movement, including the edits in place when you choose Export. You can save all 32 bars even if you have heard only the first few. Exports are available for generated music.

| Format | Contents |
| --- | --- |
| Stereo WAV | The finished stereo mix at 44.1 kHz, 16-bit |
| Multitrack MIDI | Editable notes and tempo. Assign instruments in your editor to hear the parts. |
| 4 stems + MIDI · ZIP | Four aligned stereo WAV files and the multitrack MIDI arrangement. |

The instruments in each movement vary. The ZIP groups them by musical role.

| Stem | Sounds |
| --- | --- |
| Pads | Pads, swells, granular clouds, strings, weather and the resonant responses to the melody |
| Melody | Keys, bells, felt piano, electric piano and plucked resonator |
| Bass | Bass line |
| Drums | Kick, snare and hi-hats with tape saturation |

Environmental sounds appear in the stereo mix and the Pads WAV. They have no MIDI notes. Use the WAVs to keep the instrument sounds and effects. Use MIDI to play the parts with your own instruments.

For Ableton Live, set the project tempo to the BPM shown in the panel. Unzip the stems and place all four WAV files on separate audio tracks at **1.1.1**. Leave Warp off for the original timing. To replace a part, mute its stem and assign instruments to the corresponding MIDI tracks. For example, if your Melody stem contains felt piano and bells, bring in both MIDI parts to keep the arrangement intact.

If a render is taking too long, use **Cancel**. If your browser missed the download, try **Download again** while the movement is still selected.

## Use your own sound

**Open audio** or drop an audio file onto the page. MP3 and WAV are good first choices. Playback depends on the formats your browser supports. The file stays on your device.

- **Play now** skips the initial wait while Afterbloom analyzes the track in the background.
- Drag the timeline to seek. When a map is available, the lines mark estimated passages and the orange marker indicates the strongest detected release.
- In Journey, a named world or Generative mode, open **Adjust the visual** (sliders icon). With **Follow musical structure** enabled, **Foresight** lets the visuals anticipate mapped changes. Use **Jump to a section** when multiple sections are available. Turn Foresight off to follow the sound as it plays and keep the map for seeking.
- Files over 320 MB, tracks longer than 30 minutes and tracks that cannot be mapped use live analysis. Section boundaries and theme matches are estimates.

**Use mic** listens through the default input. Allow microphone access, then look for the level bar below the title. Adjust **Mic gain** under the sliders icon. The microphone feeds the visuals locally and stays out of your speakers. Choose **Stop mic** when finished.

To return to generated music from either source, press **S** and select a mood.

## Direct the visuals

The first menu controls **what you see**. It works with all three sound sources.

- **Journey** moves among Magnetism, Mycelium, Abyss, Cathedral, Aurora, Cosmos, Iris, Starling and Mirage. Use the arrows to explore. Select a world by name to stay there, then choose **Journey** to travel again.
- **Classic** follows bass, mids, highs and hits. **Expressive** adds pitch trails, sparks, swells and color changes. **Generative** evolves the geometry across longer passages. Use **Hold form** and **Next form** under the sliders icon to direct it.

In **Journey**, a new piece can open in a different world even in the same mood. Its opening world returns at Homecoming. Select a single world or use **Hold** to watch that place change with the music.

| World | Detail to look for |
| --- | --- |
| [Magnetism](https://leemark.github.io/afterbloom/?world=Magnetism#music=17-Signal-140014-1) | Hard bass hits break the inner strands. Watch them reconnect and split into a second pair of poles. |
| [Mycelium](https://leemark.github.io/afterbloom/?world=Mycelium#music=17-Ember-5-1) | Spores travel from living tips to new sites. Four smaller colonies can take root as the camera draws back. |
| [Abyss](https://leemark.github.io/afterbloom/?world=Abyss#music=17-Tide-27-1) | A flash travels from the nearest bell to distant jellies. Stay through a swell to catch the silhouette of a ray. |
| [Cathedral](https://leemark.github.io/afterbloom/?world=Cathedral#music=17-Signal-140014-1) | Each of the twelve panes represents a pitch class. Listen for a chord change, then follow the colored shafts down to the floor. |
| [Aurora](https://leemark.github.io/afterbloom/?world=Aurora#music=17-Signal-140014-1) | Notes send light along the ridges. Bass disturbs the water. At a climax the camera lifts toward a crown of light. |
| [Cosmos](https://leemark.github.io/afterbloom/?world=Cosmos#music=17-Tide-27-1) | Follow one bright nursery as the camera moves in through the spiral arms. Individual stars answer the harmony. |
| [Iris](https://leemark.github.io/afterbloom/?world=Iris#music=18-Hush-7-1) | The bud opens to reveal veins and dew. Watch the outer petals slip away and grow back. |
| [Starling](https://leemark.github.io/afterbloom/?world=Starling#music=18-Grove-7-1) | A flock splits around an opening and banks into a spiral. Accents run along the folds of its wings. |
| [Mirage](https://leemark.github.io/afterbloom/?world=Mirage#music=18-Velvet-6-1) | A moving shadow darkens the dunes. Watch for the last bead of light at the edge of the sun and the first one as it returns. |

Choose a link above and press **Play music**. A world keeps its progress while you visit another world in the same performance. Try staying in Mycelium for 30 seconds, pressing **W**, then **Shift + W** to return. **Reset look**, a new piece or a seek in a local file starts the visual history over. A shared link replays the music without saving your path through the worlds. To include a starting world, insert `?world=Iris` or another world name immediately before `#music=`.

With **Flow** on, select Iris and press **W** to see petals fold into birds. Press **Shift + W** to reverse the change. Try moving directly from Abyss to Aurora using the world menu, or from Mycelium to Cathedral. **Crossfade** gives a simpler dissolve. Lower **Camera movement** to keep the view steadier, or lower **Drift** to slow the eclipse and other long motions.

With **Follow musical structure** on, generated notes trigger small trails and drum sparks in the worlds. The controls for pitched trails and sparks also affect these accents. For Signal, Tide and Ember, the sounding pad notes light the glass. For the four recorded moods, files and microphone, the glass follows prominent frequencies in the mixed audio. A bright overtone can light a different pane than the fundamental. No additional setup is needed.

The second menu controls **how quickly the visuals respond**. Try **Percussive** for tight drum hits, **Fluid** for accents with a flowing tail, or **Ethereal** for gradual swells and long fades. Changing this profile leaves the music untouched.

Open **Adjust the visual** to change the palette, drift, response or playback volume. **Freeze visual** keeps the audio playing. **Reset look** restores visual defaults. Other controls depend on the mode.

| Control | What changes |
| --- | --- |
| Expression and Music mappings | Strength of the extra effects and which sound features drive them |
| Recent memory and Evolution speed | How much recent audio informs the scene and how quickly it evolves. The **Memory** slider under **Shape music** controls the melody separately. |
| Camera movement | Motion through the scene. This setting uses no webcam. |
| Transitions | **Flow** weaves worlds together. **Crossfade** fades between them. |

## Perform with your hands

Press **G** or choose the hand icon to open **Invisible Conductor**. **Test tracker** uses a built-in photo without opening the camera. For live control, choose **Start camera**, allow access and enable **Show preview** for a mirrored view. Video is processed on your device. These gestures shape the visuals.

| Default gesture | Effect |
| --- | --- |
| Move two hands apart or together | Expand or contract the scene |
| Raise or lower your hand | Change brightness |
| Move sideways | Shift the color |
| Tilt your wrist | Rotate the visual |
| Pinch thumb and index finger | Change thread width |
| Hold a fist briefly, then open quickly | Compress the bloom, then send out a wave |
| Cup both hands toward each other | Gather light between them |
| Point with your index finger | Draw a luminous trail with sparks |

With two hands, height and color follow the midpoint. Use the first hand you raised to pinch, tilt or point. Try Classic or Expressive to see individual threads clearly.

Use **Gesture mappings** to reassign controls or disable effects. Increase **Smoothing** for steadier movement, or reduce it for faster response. **Size range** limits expansion and contraction. **Lock gestures** holds the current values. Closing the panel or locking gestures leaves the camera running. Use **Stop camera** to release it.

## Troubleshooting

| Symptom | Try this |
| --- | --- |
| A recorded mood won’t load | Check your connection on the website. For offline listening, open the packed `Afterbloom.html` file. The web version of `index.html` needs a server to load the recordings. |
| I see the music panel but no sliders | Older replay links use the original instruments. Start a new piece and open **Shape music**. |
| Music plays but the image is still | Open the sliders and choose **Resume visual**. Afterbloom starts frozen when the device requests reduced motion. Check **Response** too. |
| Mic or camera will not start | Open the [HTTPS site](https://leemark.github.io/afterbloom/) directly. Check browser and system permissions, choose the right default device and close other apps using it. |
| Visuals stutter | Press **D** and leave **Detail** on **Adaptive** for a few seconds. If Light is still too slow, Adaptive can lower the resolution further. |
| Beats seem late or missed | In Diagnostics, check **AudioWorklet** or **Waveform**. Waveform still detects hits. Use **Retry AudioWorklet** if offered. Adjust **Hit sensitivity**, **Attack** and **Release**. **Reset timing** restores the current profile's attack and release. |
| A shortcut does nothing | Click the background to move focus away from a control, then try again. Use buttons directly if your browser reserves the key. |

For a live timing check, open **Diagnostics → Clap test**. This switches to the mic. Clap once per second and watch the marker. **Hit p95** measures the delay from detection to drawing for 95% of recent hits, excluding microphone capture and display delay. For the full delay, film your hands and screen together in slow motion and divide the frames from contact to flash by the recording frame rate. Choose **End test**, then **Stop mic**.

## Keyboard reference

| Key | Action |
| --- | --- |
| **Space** | Toggle playback with the page background focused. During live input this stops the mic. |
| **S** | Open or close the music panel |
| **W** / **Shift + W** | Next / previous world |
| **J** | Start, hold or resume Journey |
| **M** | Cycle Classic, Expressive, Generative and Journey |
| **1** / **2** / **3** | Percussive / Fluid / Ethereal |
| **G** / **L** | Open or close Conductor / lock or unlock active gestures |
| **D** | Toggle Diagnostics |
| **H** / **F** | Hide or show controls / toggle fullscreen where supported |
| **Esc** | Close the music panel first if open. Otherwise stop the camera and mic, close panels and restore controls. |
