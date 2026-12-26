# StanScan.ai

StanScan shows how the news has talked about a public figure over time. Search one of 50 people and see their yearly headline sentiment next to their Google Trends interest from 2004 to 2025, the headlines behind the numbers, related people, and an overall letter grade.

**Live demo:** https://stanscan.vercel.app

Built at DataHacks 2025 by a team of three: Viki Shi, Izak Vucharatavintara and Peter Shamoun. The app was revised after the event. The collected data is unchanged, and so is the grading formula, except that a person with no data now gets no grade.

![Beyoncé's profile on desktop: bio, letter grade, a chart of headline sentiment and Google Trends interest, highlights and related people](docs/profile-desktop.png)

<img src="docs/profile-phone.png" width="300" alt="The same chart on a phone, with the details for 2025 below it">

## Run it

You need [Node.js](https://nodejs.org/) 22 (22.22.2 or later), 24 (24.15 or later), or 26 and up. From this folder:

```
npm start
```

This installs the packages, starts the app and prints its address, normally http://localhost:5173/. All the data is bundled, so there are no API keys to set up.

After that first run you can also use:

| Command | What it does |
|---|---|
| `npm test` | Runs the tests for scoring, data loading, search and every page state |
| `npm run typecheck` | Checks the TypeScript |
| `npm run build` | Makes a production build in `frontend/dist` |

## How it works

The app is a static site built with React, TypeScript and Vite. It uses D3 for the chart's scales and shapes, MUI for the interface, Fuse.js for fuzzy search and PapaParse to read the data. There is no server.

1. [`dataset.ts`](frontend/src/data/dataset.ts) loads the three data files once and joins them by name. Every page shares that one load, and a failed load can be retried.
2. [`search.ts`](frontend/src/utils/search.ts) matches names despite typos and missing accents, so "beyonce" finds Beyoncé.
3. [`grade.ts`](frontend/src/utils/grade.ts) and [`highlights.ts`](frontend/src/utils/highlights.ts) turn the yearly scores into the grade and highlights. They are plain functions with their own tests.
4. [`TrendGraph.tsx`](frontend/src/components/TrendGraph.tsx) draws the chart. It resizes with the page and works with a mouse, touch or the arrow keys.

The Python notebooks that collected and scored the data are kept as a record of the method.

## The data

Everything was collected in April 2025 and has not been updated since, so 2025 is a partial year.

| File | Contents | Source |
|---|---|---|
| [`trends.csv`](frontend/public/data/trends.csv) | 1,100 yearly averages of search interest, 22 per person | Google Trends through SerpApi ([notebook](popularity_extraction.ipynb)) |
| [`celebrity_timeline_db.json`](search/celebrity_timeline_db.json) | 2,785 search results, at most 3 per person per year | Google Custom Search, limited to a list of news sites and event keywords ([notebook](search/DB_BUILDER.ipynb)) |
| [`sentiment.csv`](frontend/public/data/sentiment.csv) | 1,036 yearly sentiment averages, 9 to 22 per person | Those search results, scored by a language model ([notebook](search/SENTIMENT.ipynb)) |
| [`celebrities.csv`](frontend/public/data/celebrities.csv) | Birth date, occupation, bio and related names for 50 people | Birth date and occupation lookups use API Ninjas ([notebook](popularity_extraction.ipynb)). The source of the bios and related names is not recorded |

The sentiment model is [DistilBERT fine-tuned on SST-2](https://huggingface.co/distilbert/distilbert-base-uncased-finetuned-sst-2-english). It reads each result's headline and snippet, not the article, and scores it from very negative to very positive. The app shows the yearly average on a scale from −10 to +10.

### What the data can't tell you

- **The model was trained on movie reviews.** It judges the tone of the words, so a sad story about someone admired can score as negative.
- **There are few headlines behind each point.** 94 of the 1,036 yearly averages rest on a single result.
- **The year is the year searched for, not the publish date.** Of the 1,018 results with a year in their link, 741 (73%) match the year they are filed under.
- **Some headlines are about someone else.** Tom Hanks's 2025 headline is about Tom Cruise.
- **Search interest can't be compared between people.** Google Trends scales each person to their own peak.

## The grade

The grade sums up headline tone. It is not a poll and says nothing about what someone is like. It is the team's original hackathon formula:

| Weight | Part |
|---|---|
| 40% | Average sentiment of the last 3 years with headlines |
| 25% | Average sentiment of all years |
| 15% | Change between the first and last year |
| 10% | Steadiness from year to year |
| 10% | Strength of the single strongest headline, good or bad |

Then 10 points are added to everyone. The formula has known weaknesses:

- **The strongest-headline part does nothing useful.** The model is so sure of itself that this part gives all 50 people between 8.49 and 8.50 points.
- **The 10 extra points are a flat bonus with no stated reason.** Even with them, 13 of the 50 people get an F.
- **The change over time uses only two years,** the first and the last. Everything in between is ignored.
- **The letter can look wrong next to the score.** It uses the exact score, while the page shows a rounded one. This affects 4 people. Elon Musk's 59.81 shows as 60, which looks like a D−, but the grade is an F.

## Known limitations

- The data can't be refreshed from this repo. The notebooks need API keys, one imports a search helper that is missing, and the code that wrote `trends.csv` and `celebrities.csv` is not in the repo.
- Headlines link to outside news sites, and some of those links may no longer work.
- Only 31 of the 146 related names have a profile to link to. The rest are plain text.
- The chart's values can be read one year at a time, but there is no table view.
