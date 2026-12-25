# What a Dollar Was

One dollar, ten everyday things, 1913 to 2026. Turn back the years and watch the pile grow; come forward and watch it shrink to half a loaf of bread.

**[Open it](https://quentin-drucker.github.io/what-a-dollar-was/)**

[![Running from 1913 to 2026: piles of goods on a giant engraved silver dollar shrink as the years pass](docs/years.webp)](https://quentin-drucker.github.io/what-a-dollar-was/)

## The trailer

https://github.com/user-attachments/assets/57060a8d-d446-44e6-9581-f3e2088af57f

If it does not play here, [watch it on the site](https://quentin-drucker.github.io/what-a-dollar-was/trailer.mp4). Turn your sound on.

| Turn the coin | Drag through the years |
|:---:|:---:|
| ![A hand drags the coin around and clicks the sugar label](docs/turn.webp) | ![The year marker slides along the chart and the piles grow and shrink](docs/travel.webp) |
| **Type any year** | **Meet the history** |
| ![Typing 1933 brings up taller piles and the story of that year](docs/type.webp) | ![Gold bars, a dime, an oil barrel, a snowflake, a house and a hen rise in turn on the pedestal](docs/history.webp) |

## What you can do

- **Travel through the years.** Drag the timeline, scroll over the coin, type a year (try your birth year), or press Play.
- **Turn the coin**, or click a label, to bring any good to the front. The chart follows it. When a dollar no longer buys a whole one, the missing part is only dotted in.
- **Meet the history.** 23 events, from the founding of the Federal Reserve to the 2026 oil shock, each bring up an engraved centerpiece, the item they hit hardest, and links to the sources behind the story.
- **Watch the ink.** It follows the seal on the paper money of the time: gold, then silver-certificate blue, then Federal Reserve green.
- **Listen.** Years pass like banknotes under a thumb, a press comes down when you land on an event, a silver dollar is set on the counter when the money changes, and every good lands like what it is.
- **Compare with wages.** Each price also shows how long it took to earn at the federal minimum wage.

## The numbers

Every price is a published US average, and the full table is under *Prices and sources* on the page. The source files are in [`tools/raw`](tools/raw), and `npm run data` rebuilds the dataset from them.

| What | Source |
|---|---|
| Food, 1913–1970 | *Historical Statistics of the United States*, series E 187–202 |
| Food, 1971–1978 | *Statistical Abstract of the United States 1978*, table 801 |
| Food since 1980, gasoline since 1976 | Bureau of Labor Statistics average prices, via FRED |
| Gasoline, 1929–1975 | US Department of Energy Fact 915; EIA *Monthly Energy Review*, table 9.4 |
| Stamps | USPS Historian |
| Overall prices, minimum wage | CPI-U and US Department of Labor, via FRED |

Good to know: food for 1979 and coffee for 2008–2009 are estimates between published years, marked with `*`. The 1913–1978 food tables were read by eye from scans. 2026 runs through November. Package sizes and survey methods changed over the century, so small year-to-year moves mean less than the long run.

## The history

Every event text was checked against its sources, which are linked beside the story and listed together under *Prices and sources*. They are mostly public records: Federal Reserve History, the Bureau of Labor Statistics, the National Park Service, the US Mint, the FDIC, the USDA and the Energy Information Administration. Prices quoted in the stories come from the dataset itself, and tests check the main claims made about them.

## Easy to read

Text is at least 16 pixels, buttons are at least 44 pixels tall, and nothing sits on top of the text at any size from a small phone to a large monitor. Everything works by mouse, touch or keyboard, animation follows the system's reduced-motion setting, and every price is also in a plain table. An automated check with axe-core found no accessibility problems; it has not been tested with a screen reader.

## How it works

Three.js, plain JavaScript and Vite. There are no model, texture or sound files: the goods, labels, icons, centerpieces and sounds are all made in code. The sounds are small physical models of struck wood, tin, glass and silver, and of paper and powder ([`src/foley.js`](src/foley.js)). The engraved look is a shader that turns light into line width and doubles or halves the line spacing with distance, so the lines keep a steady pitch on screen.

```
npm install
npm run dev
npm test
```
