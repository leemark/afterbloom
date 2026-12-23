# Playing Afterbloom

[Open Afterbloom](https://leemark.github.io/afterbloom/) · [Project overview](../README.md) · [Developer guide](developer-guide.md)

Afterbloom turns sound into moving light. It can compose music in your browser, play a track from your device, or listen to a live performance. A camera is optional and lets you shape the visuals with your hands.

[Music and replay](#make-a-piece-and-keep-a-favorite) · [Export](#export-to-a-music-editor) · [Files and mic](#use-your-own-sound) · [Visuals](#direct-the-visuals) · [Hand gestures](#perform-with-your-hands) · [Troubleshooting](#troubleshooting) · [Shortcuts](#keyboard-reference)

## Your first minute

1. Choose **Play music**. Leave the two menus on **Journey** and **Fluid** to start.
2. Open **Signal** beside Pause, or press **S**. Watch the moving line cross four bars of notes. The panel shows the key, chord, passage, elapsed time and movement duration.
3. Press **S** again to close the panel. When you see a world you like, choose **Hold**. The scene keeps responding to the music. Choose **Resume** beside the world name to continue the journey.
4. Press **H** for an unobstructed view. Tap the scene or press **H** again to bring the controls back.

For a repeatable listening test, open [Signal in G minor](https://leemark.github.io/afterbloom/#music=Signal-140014-1) and choose **Play music**. In Journey, watch the build give way to Cosmos at **1:00** and listen for the chorus returning at **1:12**.

For offline use, download [index.html](../index.html) using GitHub's **Download raw file** button and open the saved file directly in your browser. The instruments, visuals and hand tracker are included. Use the hosted site if the browser restricts device access on local files.

## Make a piece and keep a favorite

Open the music panel with **S** or the button beside playback. It can appear as the current mood, **Music**, or a musical note on small screens.

| Mood | Tempo | One movement | What to listen for |
| --- | ---: | ---: | --- |
| Signal | 80 BPM | 1:36 | Warm keys, drifting chords and a broken beat |
| Tide | 66 BPM | About 1:56 | Spacious pads, glassy bells and a slow pulse |
| Ember | 98 BPM | About 1:18 | Dark synths, syncopated bass and crisp hi-hats |

Each piece unfolds in **32-bar movements**. At the end of one movement, the next begins automatically. Ideas recur with variations. A ↺ beside a passage marks a returning theme.

| To do this | Use this control |
| --- | --- |
| Take a break without losing your place | **Pause**, then **Resume** in the playback bar |
| Hear the current movement from its first bar | **Replay** in the music panel |
| Start fresh in the same mood | **New piece** |
| Change tempo and instrumentation | Choose a different mood. This starts a new composition during playback. |
| Keep or share a movement | Choose **Copy link** while that movement is current. If a link field appears, copy the selected text manually. |

**Save a favorite before switching sources, starting another piece or letting the movement end.** The link includes the mood, a number called a seed that recreates the piece, and the movement number. It opens at the start of that movement and waits for Play. Visual settings and gestures stay local. Export a WAV to preserve the exact sound across future updates.

For example, if you love the chord change halfway through movement 2, pause, press **S** and choose **Copy link**. Paste the link into your notes. When you open it later, you'll hear movement 2 from the beginning. A bookmarked home page starts a fresh piece.

### Export to a music editor

Press **S**, check the movement number above the format menu, pick a format and choose **Export**. You get the full movement even if you have heard only the first few bars. Exports are available for generated music.

| Format | Contents |
| --- | --- |
| Stereo WAV | The finished stereo mix at 44.1 kHz, 16-bit |
| Multitrack MIDI | Editable notes and tempo. Assign instruments in your editor to hear the parts. |
| 4 stems + MIDI · ZIP | Four aligned stereo WAV files and the MIDI arrangement. Pads include swells, melody includes keys and bells, and bass and drums each have their own file. |

For Ableton Live, set the project tempo to the BPM shown in the panel. Unzip the stems and place all four WAV files on separate audio tracks at **1.1.1**. Leave Warp off for the original timing. To replace a part, mute its stem and assign instruments to the corresponding MIDI tracks. For example, the Melody stem combines the Keys and Bells tracks. If you mute that stem, bring in both MIDI parts to keep the full arrangement.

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

- **Journey** moves among Magnetism, Mycelium, Abyss, Cathedral, Aurora and Cosmos. Use the arrows to explore. Select a world by name to stay there, then choose **Journey** to travel again.
- **Classic** follows bass, mids, highs and hits. **Expressive** adds pitch trails, sparks, swells and color changes. **Generative** evolves the geometry across longer passages. Use **Hold form** and **Next form** under the sliders icon to direct it.

The second menu controls **how quickly the visuals respond**. Try **Percussive** for tight drum hits, **Fluid** for accents with a flowing tail, or **Ethereal** for gradual swells and long fades. Changing this profile leaves the music untouched.

Open **Adjust the visual** to change the palette, drift, response or playback volume. **Freeze visual** keeps the audio playing. **Reset look** restores visual defaults. Other controls depend on the mode.

| Control | What changes |
| --- | --- |
| Expression and Music mappings | Strength of the extra effects and which sound features drive them |
| Recent memory and Evolution speed | How much recent audio informs the scene and how quickly it evolves |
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
| Music plays but the image is still | Open the sliders and choose **Resume visual**. Afterbloom starts frozen when the device requests reduced motion. Check **Response** too. |
| Mic or camera will not start | Open the [HTTPS site](https://leemark.github.io/afterbloom/) directly. Check browser and system permissions, choose the right default device and close other apps using it. |
| Visuals stutter | Press **D** and try **Detail → Balanced** or **Light**. **Adaptive** adjusts detail automatically. |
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
