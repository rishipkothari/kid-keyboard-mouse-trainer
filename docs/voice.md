# Spoken cues

A calm voice tells the child what to do and now and then what just happened. The clips are made ahead of
time with Kokoro, a free open-source voice, and ship with the site: no server, account or key. It is the
same voice and speed as the tablet app (`kids-tablet-learning-app`).

**Games with a voice so far:** Wake the Owl, Spell the Word, Arrow Pick. The others show the new on-screen
lines after a miss, and have no voice buttons.

## Style

- Say what happened ("You picked the owl") or what to do ("Look for J"). No praise, and no "wrong", "oops" or "almost".
- Speak on a level's first success, on a success after three misses, and at the end of a level. Other successes get only the sound and sparks.
- Letters are said by name ("bee"), not by sound.

## Adding lines

1. Add the key and its words to `src/voice/prompts.ts`. New words go in `WORDS`; a word list typed with `SpokenWord` won't compile until its words are there.
2. Make the clips. Only new or changed ones are generated, and clips for removed keys are deleted.

   ```sh
   python3 -m venv .venv-voice
   .venv-voice/bin/pip install -r scripts/voice/requirements.txt
   .venv-voice/bin/python scripts/voice/generate.py   # --force remakes everything
   ```

   Needs Node 22+, Python 3.10+ and ffmpeg. The model (about 350 MB) downloads once. To try another voice or
   speed, change `VOICE` or `SPEED` at the top of the script and run it with `--force`.
3. In the game, call `useInstruction(keys, step, paused)` for what to do, pass a line to `onSuccess` and
   `onMiss`, and use `voice.echo(...)` for something just typed. The voice buttons appear by themselves.

A recording in `src/voice/recorded/` replaces the clip with the same name.

## Playback (`src/voice/voice.ts`)

- One line at a time. What was typed comes first, then what happened, then what to do. A newer line of the same kind cuts off the old one.
- Sound effects get quieter while the voice speaks.
- The instruction repeats once after 10 seconds with no mouse or keyboard activity, and whenever play resumes.
- Voice on/off lasts until the page is reloaded; it isn't stored.
