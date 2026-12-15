# M4 research note: Recharts (David)

**Concept:** Recharts, a charting library for React. It is not covered in CSCI 3230U.
**Where it is used:** the "My stats" page (`/stats`), which charts the movies a user has saved and the reviews they have written.
**AI help:** drafted with Claude (free model) and logged in `AI-USAGE.md` #15. Sources below were opened and read, and the bundle numbers were measured on this project.

## What it is

Recharts is a charting library built for React. Its own docs describe it as a re-designed charting library built with React and D3, released under the MIT license [1]. The README gives three ideas: it draws native SVG, it is light because it only depends on a few D3 submodules, and its chart parts are declarative components [3].

In practice a chart is a nest of React components. You hand `<BarChart>` an array of objects and add `<XAxis>`, `<YAxis>`, `<Tooltip>` and `<Bar>` as children. Each part is a React element, so it re-renders when the data changes like any other component.

```jsx
<ResponsiveContainer width="100%" height="100%">
  <BarChart data={genreCounts(movies)} layout="vertical">
    <XAxis type="number" />
    <YAxis type="category" dataKey="name" />
    <Tooltip />
    <Bar dataKey="count" />
  </BarChart>
</ResponsiveContainer>
```

## The problem it solves in MovieHub

The watchlist is a grid of posters. It does not show anything about taste: which genres dominate, which decades, how harsh the reviews are. The data already exists (saved movies have `genres`, `year` and `rating`; reviews have a 1-5 `rating`), but nobody can see the pattern. Charts make it visible at a glance. Because the data is in the browser's localStorage, the page works for guests on the live site too, with no server.

## Why Recharts instead of the alternatives

| | Chart.js | D3 | Recharts |
|---|---|---|---|
| How you use it | Create a `new Chart(canvasElement, config)` object in JavaScript [4] | Low-level toolbox for building the graphic yourself [5][6] | Compose React components [3] |
| Output | Pixels on a `<canvas>` [4] | SVG, Canvas or HTML, whatever you write [6] | SVG [3] |
| Fit with React | Imperative: you create and update the chart object yourself | Wants to own the DOM, which clashes with React | Native: data in, chart out |

My reasoning, beyond what the sources say:
- **Chart.js** draws pixels, so the bars are not DOM elements. That makes them harder to style with CSS and impossible to find in a React Testing Library test. Recharts bars are SVG elements, and our tests count them (`.recharts-bar-rectangle`).
- **D3** gives total control, but its own docs call it an alternative to doing everything yourself, not an alternative to a high-level chart library [6]. For four standard charts that is a lot of extra code. Recharts already builds on D3 pieces (scales and shapes) [3], so we still get D3's maths without writing it.

## How it works (the parts we use)

- **`ResponsiveContainer`** wraps a chart so it fills its parent. The parent must have a size of its own (we give `.stats-chart` a fixed height), otherwise there is nothing to measure [2]. Newer versions (3.3+) also have a `responsive` prop on the chart itself that does a similar job with plain CSS sizing [2].
- **`accessibilityLayer`** adds keyboard and screen-reader support to a chart. It defaults to `true` in the current docs [1]. We set it explicitly so the intent is clear.
- **Data shape:** every chart takes plain arrays. All the data shaping lives in `app/src/utils/stats.js` (pure functions with their own tests), so the chart components stay thin.

## What I learned while building it

1. **`ResponsiveContainer` in tests.** jsdom has no layout, so a chart measures as 0 by 0 and draws nothing. The Recharts source says that when `ResizeObserver` does not exist (as in jsdom) it keeps `initialDimension` instead of measuring zero (`ResponsiveContainer.js` in the installed package). So we pass `initialDimension` and do **not** mock `ResizeObserver`. My first attempt added a mock, and it made the chart disappear, because a mock makes Recharts try to measure and get 0.
2. **jsdom cannot measure text,** so axis labels do not render in tests. We assert on the bars instead.
3. **Bundle size.** Production build of this project: Recharts and the stats page are one 419 kB chunk (120 kB gzipped), loaded only when `/stats` opens with `React.lazy`. The main bundle is 296 kB (93 kB gzipped) and is unaffected.
4. **"Other" bar.** With many genres the chart gets noisy, so the smallest genres are merged into one grey "Other" bar.

## Sources

1. Recharts API docs, https://recharts.github.io/en-US/api/ (self-description, `responsive` prop, `accessibilityLayer` default, MIT license)
2. Recharts guide, "Chart size", https://recharts.github.io/guide/sizes (sizing, `ResponsiveContainer`, `responsive` prop in 3.3+)
3. Recharts README as shown on the package page, https://classic.yarnpkg.com/en/package/recharts (SVG, D3 submodules, declarative components)
4. Chart.js docs, "Getting started", https://www.chartjs.org/docs/latest/getting-started/ (canvas element, `new Chart(...)`)
5. D3, "What is D3?", https://d3js.org/what-is-d3 (low-level toolbox)
6. D3 docs source for the same page, https://github.com/d3/d3/blob/1faee88552489e5a2219ccdfe1ac5dd7578dcce6/docs/what-is-d3.md (no default presentation; an alternative to doing everything yourself; works with SVG and Canvas)

## My contribution
- Set up Recharts and the /stats page: route, navigation link, lazy loading so Recharts only loads on that page.
- Wrote the data helpers in stats.js (genreCounts, decadeCounts, ratingCounts, summarize) with unit tests.
- Built StatsPage and the genre chart with tests, and left tested placeholders for each teammate's chart.
- Reviewed and merged teammates' work, fixed the integration tests so each chart is counted separately, and hid the screen-reader table visually.
- Deployed to Netlify, prepared the demo data, and made the presentation slides.