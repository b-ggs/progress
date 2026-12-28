# Progress

A static, browser-based weight and body fat chart. Open `index.html` in a browser. No build or dependencies are required.

- Drag the chart or use the left and right arrow keys to explore check-ins. Select the date or press Escape to return to the latest check-in.
- Open settings to choose a date range, units, or one of 35 themes. Shift + left or right cycles through themes.
- Star themes to filter the picker. Daily rotation picks a different theme on the first visit each day, using favorites when there are at least two.
- The downward and upward arrows below each reading mark the all-time low and high. Changes are relative to the start of the selected range.
- In Cityscape and Alpine Valley, the sky brightens from night at your all-time highest weight to daylight at your lowest.

## Data

`checkins.js` contains public measurements in chronological order. Each row holds a local calendar date, weight in kilograms, and body fat percentage. Use `null` for unrecorded body fat; the chart shows a value interpolated by date between the neighboring readings, marked with `~`. Theme previews are static snapshots. Browser preferences stay in local storage.

GitHub Pages publishes the root of the main branch. All site assets, including the font files and their licenses, are local.
