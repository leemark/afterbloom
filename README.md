# Afterbloom

**[Play Afterbloom](https://leemark.github.io/afterbloom/)** · [User guide](docs/user-guide.md) · [Developer guide](docs/developer-guide.md) · [Music engine](docs/music-engine.md) · [Roadmap](ROADMAP.md)

Afterbloom is a browser instrument and audio visualizer. It composes music, remixes recordings, listens to a microphone, or plays a file from your device. Nine animated worlds respond to the sound. You can also shape the light with your hands using an optional webcam.

## Watch a world change

Phase 20 gives all nine worlds a musical memory. Select a world to stay there through a full passage, or let **Journey** bring you back later. Press **H** to hide the controls.

- [Abyss with Tide](https://leemark.github.io/afterbloom/?world=Abyss#music=17-Tide-27-1) starts underwater. Look past the nearest jellyfish for answering flashes and a ray passing through the shafts of light.
- [Cathedral with Signal](https://leemark.github.io/afterbloom/?world=Cathedral#music=17-Signal-140014-1) casts the sounding harmony onto the floor. Compare the rose window in the opening passage and when the theme returns at 1:12.
- [Aurora with Signal](https://leemark.github.io/afterbloom/?world=Aurora#music=17-Signal-140014-1) sends light over the ridges and across the lake. Watch the sky open as the drums land around 1:00.

## Try the new worlds

Choose a pairing and press **Play music**. The world stays selected until you choose **Journey**. Press **W** for the next world or **Shift + W** to go back.

- [Iris with Hush](https://leemark.github.io/afterbloom/?world=Iris#music=18-Hush-7-1) opens layers of translucent petals with each swell.
- [Starling with Grove](https://leemark.github.io/afterbloom/?world=Starling#music=18-Grove-7-1) sends a flock of folded birds banking through the percussion. To see petals fold into birds, start in Iris and press **W** with **Flow** enabled.
- [Mirage with Velvet](https://leemark.github.io/afterbloom/?world=Mirage#music=18-Velvet-6-1) traces the spectrum across drifting dunes under an eclipse.

## Hear the difference

Try headphones and leave **Journey** on. These pieces each take a different route through the worlds. Press **H** to hide the controls.

- [Tide](https://leemark.github.io/afterbloom/#music=17-Tide-27-1) opens underwater. Listen for the slow swells behind the plucked notes.
- [Ember](https://leemark.github.io/afterbloom/#music=17-Ember-5-1) opens in Mycelium. Follow the metallic replies to the melody and the fans of light at the ends of the branches.
- [Signal](https://leemark.github.io/afterbloom/#music=17-Signal-140014-1) has soft pitch drift and reversed fragments of electric piano. Watch the transition from Cosmos to Aurora as the drums land.

## Explore the four recorded moods

Press **S** and choose a mood from the second row. Try [Grove](https://leemark.github.io/afterbloom/#music=18-Grove-7-1) for kalimba and hand drums, [Hush](https://leemark.github.io/afterbloom/#music=18-Hush-7-1) for beatless swells, [Velvet](https://leemark.github.io/afterbloom/#music=18-Velvet-6-1) for a late-night electric piano groove or [Lumen](https://leemark.github.io/afterbloom/#music=18-Lumen-7-1) for bright arpeggios. Each mood colors all nine worlds when **Follow musical structure** is on.

Each has two original stereo recordings from Sound. Afterbloom chooses passages from one take per movement and remixes them locally. **Keep this clip** carries a favorite passage into **New mix**. Use **Export WAV** to save the stereo movement. Signal, Tide and Ember still offer editable notes, stems and MIDI.

## Hear a theme come back

Open the [Signal Prelude](https://leemark.github.io/afterbloom/#music=17-Signal-140014-1), choose **Play music** and leave **Journey** on. Listen for the seven notes the electric piano plays in the first twelve seconds. Press **S** to follow the chords and notes.

| Time | What to listen and look for |
| --- | --- |
| 0:00 | The theme begins in E♭ Dorian in Magnetism. |
| 0:12 | A felt piano takes over as the petals of Iris unfold. |
| 0:48 | A plucked sound cuts through the build in Cosmos. |
| 1:00 | The beat lands in Aurora. |
| 1:12 | The opening melody returns over different chords in Magnetism. |
| 1:36 | The second movement, Departure, moves to A♭ Mixolydian. |
| 4:48 | The melody comes home on felt piano. [Jump to Homecoming](https://leemark.github.io/afterbloom/#music=17-Signal-140014-4) to hear it right away. |

To play with the arrangement, press **S** and expand **Shape music**. Try lowering Energy and raising Space. When you hear a melody you like, choose **Keep this phrase**, then **New piece**. The new piece opens with the same notes and rhythm. Use **Copy link** to save a movement or **Export** to take it into your music editor.

[Phase 14](https://leemark.github.io/afterbloom/#music=Signal-140014-1) and [Phase 15](https://leemark.github.io/afterbloom/#music=15-Signal-140014-1) links still use their original sounds. Choose **New piece** during playback to hear the current instruments and soundscapes.

## Choose a guide

- **[Playing Afterbloom](docs/user-guide.md)** covers the seven moods, audio inputs, visual modes, gestures, shortcuts, troubleshooting and how to take a piece into Ableton Live.
- **[Developing Afterbloom](docs/developer-guide.md)** covers local setup, where to find the code, audio analysis, rendering, hand tracking, testing and GitHub Pages.
- **[Inside the music engine](docs/music-engine.md)** traces the Signal example from its seed to the notes, visuals, stereo mix, four stems and MIDI. It includes a runnable score inspection.

## Run it yourself

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local app](http://127.0.0.1:8000/). [index.html](index.html) loads each recording from [audio/](audio/) as needed.

For a single offline file, run `python3 tools/pack-offline.py` and double-click `Afterbloom.html`. It includes all eight recordings.

Audio, files and camera frames are processed on your device. Playing generated music needs no device permissions. A new replay link includes the mood, seed, movement, slider changes and any kept melody or clip. No audio, local filenames or camera frames are shared.
