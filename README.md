# Cosmosphyr

Marketing site for Cosmosphyr. The page is one continuous journey: a galaxy
gathers into a sphere, the sphere becomes each service, you fly inside it to see
the work, watch a planet being built, and land on it to get in touch.

```bash
npm install
npm run dev
```

## Where things live

| Path | What it holds |
| --- | --- |
| `content/` | All copy, services, process steps and projects |
| `features/voyage/journey.ts` | Scroll position turned into one journey time shared by canvas and DOM |
| `features/voyage/tracks.ts` | The beats: when each step starts and ends |
| `features/voyage/gl/` | The WebGL scene (particles, planet, curved project walls) |
| `features/sections/` | One component per stage of the page |
| `app/globals.css` | Colours, type and layout, including the static layout |

The static layout is used when WebGL 2 is missing or the visitor prefers reduced
motion. The contact form needs the variables in `.env.example`.
