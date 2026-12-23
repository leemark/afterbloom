# Afterbloom

**[Play Afterbloom](https://leemark.github.io/afterbloom/)** · [User guide](docs/user-guide.md) · [Developer guide](docs/developer-guide.md) · [Music engine](docs/music-engine.md)

Afterbloom is a browser instrument and audio visualizer. It composes and synthesizes music, listens to a microphone, or plays a file from your device. Six animated worlds respond to the sound. You can also shape the light with your hands using an optional webcam.

## Hear a theme come back

Open [Signal in G minor](https://leemark.github.io/afterbloom/#music=Signal-140014-1), choose **Play music** and leave **Journey** on. Press **S** to follow the chords and notes. This 96-second movement makes a good first listen.

| Time | What to listen and look for |
| --- | --- |
| 0:24 | The keys introduce a four-bar melody in Cathedral. |
| 0:36 | Bass and drums fall away as the scene moves into Abyss. |
| 0:48 | A snare roll gathers speed in Magnetism. Listen for the brief dip in volume. |
| 1:00 | The kick and bass land together in Cosmos. |
| 1:12 | Cathedral returns. The keys repeat the melody, this time with more bells answering it. |

Leave it playing for the next movement, or choose **New piece** for a fresh start. To keep a movement, choose **Copy link** or **Export** while it plays.

## Choose a guide

- **[Playing Afterbloom](docs/user-guide.md)** covers the three moods, audio inputs, visual modes, gestures, shortcuts, troubleshooting and how to take a piece into Ableton Live.
- **[Developing Afterbloom](docs/developer-guide.md)** covers local setup, where to find the code, audio analysis, rendering, hand tracking, testing and GitHub Pages.
- **[Inside the music engine](docs/music-engine.md)** traces the Signal example from its seed to the notes, visuals, stereo mix, four stems and MIDI. It includes a runnable score inspection.

## Run it yourself

The app lives in [index.html](index.html). Download the raw file for offline playback, or serve a checkout with `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local app](http://127.0.0.1:8000/). There is no build step.

Audio, files and camera frames are processed on your device. Playing generated music needs no device permissions. A replay link contains just the mood, seed and movement number.
