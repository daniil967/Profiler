# Mindful Eating audio (V4)

The original recordings are user-owned. The deployed Site source commit `89508d28e12962fc83a7b3d715064d141d4d666d` includes the complete fast-start AAC assets. This GitHub branch tracks the application code and tests; the media binaries are retained in the Site repository, not duplicated here.

| Relative asset | Original recording | Exact length |
|---|---|---|
| `audio/mindful-eating-3.m4a` | `3 min meditation.mp4` | 220.9067 s |
| `audio/mindful-eating-6.m4a` | `6 min meditation food.mp4` | 393.024 s |
| `audio/mindful-eating-15.m4a` | `15 min meditation.mp4` | 870.818 s |

For a standalone build, restore those assets to `audio/` and `dist/audio/`. The container already contains audio-only AAC; fast-start packaging moves the MP4 metadata ahead of media data, without re-encoding. Other practices retain their original durations.