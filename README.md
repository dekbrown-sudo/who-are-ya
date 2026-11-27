# WHO ARE YA?

Daily footballer quiz. Static page (`index.html`, `players.json`) plus one Netlify Function for the weekly leaderboard.

- `players.json`: one entry per day, in schedule order. Entry 1 is quiz #1 (22 Nov 2026). Generated from the clue database source.
- `netlify/functions/leaderboard.mjs`: `GET/POST /api/leaderboard`, stored in Netlify Blobs (store `leaderboard`, key `<monday-date>/<player-id>`).
- Points: clue 1 = 4, clue 2 = 3, clue 3 = 2, clue 4 = 1, missed or not played = 0. The week runs Monday to Sunday and resets at midnight on Sunday, UK time.
