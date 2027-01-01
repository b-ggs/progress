# Progress

A static, browser-based weight and body fat chart. Open `index.html` in a browser. No build or dependencies are required.

- Hover over the chart to preview check-ins and click to select one. On touch screens, drag the chart. The left and right arrow keys also move between check-ins. Select the date or press Escape to return to the latest check-in.
- Open settings to choose a date range, units, or one of 10 themes. Shift + left or right cycles through themes.
- Settings preview on the chart as you change them. Press Done or × to keep them, or press Escape to go back.
- Themes are listed alphabetically. Shuffle picks a random theme and mixes up the list until you reopen settings.
- Star a theme to make it the default the page opens with. Without a star, it opens with the last theme used. Daily rotation picks a different theme on the first visit each day and takes priority over the default.
- The downward and upward arrows below each reading mark the all-time low and high. Changes are relative to the start of the selected range.
- Themes follow fat mass (weight × body fat percentage), so the same weight looks better at a lower body fat. The scale is curved to stay gloomy at 25% body fat and above, and conditions keep getting worse toward your all-time high: storms build, lights fail, and the abstract themes fray or crack.
- Afterglow, Night Run, Forma, Night Shift, and Strata gain color as fat mass falls. Night Shift also lights up more windows, and the layers in Strata grow deeper.
- In Cityscape and Alpine Valley, dark rain clouds at your all-time highest fat mass clear to a sunrise, then to daylight at your lowest. Lighthouse goes from a storm to calm seas. Villefranche-sur-Mer brings sunshine and beachgoers to a wooded bay as a bus winds along the hillside. Nice looks down from Castle Hill as rain clears, beachgoers return and boats cross the bay. Turn on reduced motion to keep the scenes still.

## Goal

`window.goal` in `checkins.js` sets a target date, weight in kilograms, and body fat percentage. Until a check-in reaches that date, Strata extends each layer to the goal with a hollow outline. The other themes draw a dashed line from the latest check-in to the goal. Hover over the goal marker, or select it like a check-in, to show the target in the main readings.

## Data

`checkins.js` contains public measurements in chronological order. Each row holds a local calendar date, weight in kilograms, and body fat percentage. Use `null` for unrecorded body fat; the chart shows a value interpolated by date between the neighboring readings, marked with `~`. Theme previews are static snapshots. Browser preferences stay in local storage.

GitHub Pages publishes the root of the main branch. All site assets, including the font files and their licenses, are local.
