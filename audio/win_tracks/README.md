# Win audio per subject

The sound that plays when a student finishes a level cleanly is chosen here, by subject.

- Default: the student's name song (`audio/name_songs/`), exactly as before.
- `tag`: a short sung line played right after the name song. Used for الرياضة، التاريخ، عربي.
- `file`: a complete win track that replaces the name song for that subject. Used when a track or song is supplied for a subject (programming has its own slot).

Keys are the game's own `subjectId` values, plus `programming` for the programming book and its JavaScript / C++ / general-code tracks. Mixed exams (full-book exam, daily challenge) and any subject without an entry keep the plain name song.

## Adding or replacing one subject

1. Put the audio file in this folder.
2. Point that subject's `file` (or `tag`) at it in `config.json`.
3. Commit. Nothing else changes.

## What the files should be

- mp3, mono, 44.1 kHz or 24 kHz, 64–128 kbps.
- `file`: 5–15 seconds, no silence at the start, peak around -1 dB, about -15 LUFS.
- `tag`: 1.5–3 seconds, sung, ending on the beat.
- WAV or m4a are fine to hand over; they get converted to the format above before committing.
