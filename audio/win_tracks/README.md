# Win audio per subject

What plays when a student finishes a level is chosen here, by subject, in two parts:

1. The main sound: `file` for a supplied track, otherwise the student's own name song.
2. Then `congrats` — «مستر محمد نصر بيهنيك على مجهودك» — after whatever came before it, for every subject.

`tag` is a short sung line that plays after the name song, used for الرياضة، التاريخ، عربي.

Keys are the game's own `subjectId` values, plus `programming` for the programming book and its JavaScript / C++ / general-code tracks. Mixed exams (full-book exam, daily challenge) and any subject without an entry keep the plain name song.

## Adding or replacing one subject

1. Put the audio file in this folder.
2. Point that subject's `file` (or `tag`) at it in `config.json`.
3. Commit. Nothing else changes.

## What the files should be

- mp3, mono, 24 kHz, 64 kbps (the game's other audio is the same).
- `file`: 8–15 seconds, no silence at the start, about -15 LUFS.
- `tag`: 2–6 seconds, sung, ending on the beat.
- WAV or m4a are fine to hand over; they get converted to the format above before committing.

| file | used by | source |
| --- | --- | --- |
| `programming.mp3` | البرمجة | supplied clip «مبروك / يا ابن المحظوظة» |
| `science.mp3` | العلوم | supplied track «الشقاوة» |
| `school_a.mp3` | اللغات والإنجليزي | supplied children's song «شاطر شاطر» |
| `school_b.mp3` | الفلسفة والتربية الدينية | supplied cartoon school song |
| `tag_math/history/arabic.mp3` | الرياضة / التاريخ / عربي | name song + sung subject line |
| `congrats.mp3` | كل المواد | «مستر محمد نصر بيهنيك على مجهودك» |
