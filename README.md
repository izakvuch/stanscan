# StanScan.ai

[![CI](https://github.com/izakvuch/stanscan/actions/workflows/ci.yml/badge.svg)](https://github.com/izakvuch/stanscan/actions/workflows/ci.yml)

StanScan shows how the news has talked about a public figure over time. Search one of 50 people and see their yearly headline sentiment next to their Google Trends interest from 2004 to 2025, the headlines behind the numbers, and a letter grade that shows how it was worked out. Or put two people side by side.

**Live demo:** https://stanscan.vercel.app, or go straight to [Tom Hanks vs Beyoncé](https://stanscan.vercel.app/compare/36/41)

Built at DataHacks 2025 by a team of three: Viki Shi, Izak Vucharatavintara and Peter Shamoun. The app was revised after the event. The comparisons, share cards, labelled swings, grade breakdown and standing among the 50 were all added then. The collected data is unchanged, and so is the grading formula, except that a person with no data now gets no grade.

![Beyoncé's profile on desktop: bio and B- grade, what each part of the formula adds to it, and a chart of headline sentiment and Google Trends interest with the three biggest swings labelled](docs/profile-desktop.png)

## What it does

- **Profiles.** Each person has a chart, highlights, related people and a grade. Search copes with typos and missing accents.
- **A grade you can check.** Every profile shows how many points each part of the formula adds, and where the grade stands: "Higher grade than 66% of the 50".
- **Labelled swings.** The biggest jumps in sentiment are numbered on the chart, with the headline behind each one.
- **Comparisons.** Pick any two people to see their charts, grades and points together. Each of the 1,225 pairs has its own address.
- **Share cards.** Each profile and comparison has its own link preview, with an image drawn from the data.

![Tom Hanks and Beyoncé compared: both grades, then one panel for headline sentiment and one for search interest, with a solid line for Tom Hanks and a dashed line for Beyoncé](docs/compare-desktop.png)

<img src="docs/share-card.png" width="600" alt="The share card for the same comparison: both names and grades above a chart of their headline sentiment by year">

<img src="docs/profile-phone.png" width="300" alt="Beyoncé's chart on a phone, with the details for 2025 and the numbered swings below it">

## Run it

You need [Node.js](https://nodejs.org/) 22 (22.22.2 or later), 24 (24.15 or later), or 26 and up. From this folder:

```
npm start
```

This installs the packages, starts the app and prints its address, normally http://localhost:5173/. All the data is bundled, so there are no API keys to set up.

After that first run you can also use:

| Command | What it does |
|---|---|
| `npm test` | Runs the 241 tests, which cover scoring, data loading, search, comparisons, link previews and every page state |
| `npm run typecheck` | Checks the TypeScript |
| `npm run build` | Makes a production build in `frontend/dist`, including every link preview page and share card |

## How it works

The app is a static site built with React, TypeScript and Vite. It uses D3 for the chart's scales and shapes, MUI for the interface, Fuse.js for fuzzy search and PapaParse to read the data. There is no server.

1. [`dataset.ts`](frontend/src/data/dataset.ts) loads the three data files once and joins them by name. Every page shares that one load, and a failed load can be retried.
2. [`search.ts`](frontend/src/utils/search.ts) matches names despite typos and missing accents, so "beyonce" finds Beyoncé.
3. [`grade.ts`](frontend/src/utils/grade.ts), [`percentile.ts`](frontend/src/utils/percentile.ts), [`spikes.ts`](frontend/src/utils/spikes.ts) and [`highlights.ts`](frontend/src/utils/highlights.ts) turn the yearly scores into everything the pages show. They are plain functions with their own tests, and one test pins all 50 grades to the original formula's results.
4. [`TrendGraph.tsx`](frontend/src/components/TrendGraph.tsx) and [`CompareChart.tsx`](frontend/src/components/CompareChart.tsx) draw the charts. They resize with the page and work with a mouse, touch or the arrow keys.
5. [`prerender/`](frontend/prerender) makes the link previews. Sites that show previews don't run JavaScript, so the build writes a real page for each of the 50 profiles and 1,225 comparisons, with its title, description and image already in it. It also draws the images: 50 profile cards, 1,225 comparison cards and one for the home page. satori and resvg do the drawing during the build and are never sent to the browser.

### Rules worth knowing

- **Standing.** "Higher grade than 66% of the 50" is the share of people whose exact score is lower. Equal scores would get the same percentage, but no two are equal. The lowest person is shown as "Lowest of the 50".
- **Swings.** A swing is labelled when sentiment moves at least 5 points between two years in a row, and that year's strongest headline points the same way and names the person. Each person gets up to three, 147 in all. The headline rule means the biggest swing isn't always labelled: it is for 44 of the 50 people. When a swing rests on a year with a single headline, which 35 do, the label says so.
- **Comparing interest.** Each person's search interest is drawn as a percentage of their own highest year. That compares when interest rose and fell, not who was searched for more.
- **Card headlines.** A profile card shows the headline from the person's most positive year that names them.
- **A different Dwayne Johnson.** The strongest 2013 headline for Dwayne Johnson is a crime story about someone else with the same name. It is never used for a swing or a card, and the chart's details for 2013 say who it is about. The 2014 swing is left out too, because it would be measured from that year. The data and the grade still include it.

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
- **Card headlines have the same problem.** 7 of the 50 have a different year in their link, and the card says so. Another 34 have no year in their link, so a wrong year can't be spotted automatically. That is why cards say "Headline found for 2006" and not "from 2006".
- **Some headlines are about someone else.** Tom Hanks's 2025 headline is about Tom Cruise.
- **Search interest can't be compared between people.** Google Trends scales each person to their own peak.
- **Zero interest means missing data, not no searches.** 51 of the 1,100 yearly averages are exactly 0, across 12 people. Shaquille O'Neal's are 0 for every year from 2004 to 2015.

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
- Link previews show the card and a short description, not the live chart. A link to an unknown person, or to a pair with the ids in the wrong order, previews as the home page. The reversed pair still opens the right comparison.
