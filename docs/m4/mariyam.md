<!-- AI-assisted - see AI-USAGE.md #18 -->
# M4 - Mariyam Sohail: Summary tiles on the My Stats page

## My part
I built the summary tiles at the top of the `/stats` page. They show four headline
numbers about the user's own activity:

- **Saved movies:** how many movies are in the watchlist
- **Reviews written:** how many movies the user has rated
- **Average review:** the average of their ratings, out of 5
- **Top genre:** the genre that appears most in their saved movies

Files: `app/src/components/SummaryTiles.jsx`, `SummaryTiles.css`, `SummaryTiles.test.jsx`.

## How it fits with Recharts
Our M4 concept is Recharts, a React charting library. The charts on the page (genre,
decade, ratings) are drawn with Recharts components like `ResponsiveContainer`,
`BarChart`, `XAxis` and `Tooltip`. Each chart takes an array of plain objects and maps
fields to the axes with `dataKey`.

The tiles are the page's summary layer, so they don't draw a chart. They use the same
data as the charts, though: `summarize()` in `src/utils/stats.js` turns the saved movies
and reviews into the four numbers, and the tiles just display them. Keeping the math in
`stats.js` (plain JavaScript, no React) means the numbers are easy to test and every
chart and tile on the page agrees.

## Decisions
- **No data:** a new user has no movies or reviews, so the counts show `0` and the
  average and top genre show "None yet" instead of a blank or `NaN`.
- **Accessibility:** each tile is a `<dt>`/`<dd>` pair inside a `<dl>`, so screen readers
  read the label with its number. The big number shows on top visually using CSS
  (`column-reverse`), without changing the reading order.
- **Responsive:** the tiles sit in a CSS grid that shows 4 across on desktop and 2 across
  on phones.

## Testing
`SummaryTiles.test.jsx` checks the four numbers with sample movies and reviews, the
"None yet" state with no data, and that the component works with no props.
All 210 tests pass with `npm test`.

## What I learned
- Recharts components are regular React components, so the chart updates automatically
  when the saved movies change, just like the tiles.
- Separating data shaping (`stats.js`) from display (components) made it easy to add the
  tiles without touching anyone else's chart.

## Sources
- Recharts documentation: https://recharts.github.io/
- MDN, `<dl>` description list element:
  https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl