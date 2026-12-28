# Agent instructions

## Adding themes

Show new themes as interactive mockups before adding them to the app. Don't add one until it has been picked.

### Mock up

- Build one self-contained HTML playground outside the repo and show it inline in the conversation. If that isn't possible, give the file's full path.
- Show one large live scene with the date, readings, and chart lines in place, so legibility is judged along with the art.
- Use the real check-ins from `checkins.js`. Put a slider below the scene that runs from the heaviest check-in to the lightest.
- When there are several concepts, add a grid of named thumbnails that switch the scene and follow the slider. Caption the scene with its two extremes, such as "Bare branches → Full bloom".
- Animate the scene, and hold it still when reduced motion is on.

### Check before showing

- Look at each scene at its heaviest, middle, and lightest states, and at desktop and phone widths.
- Keep readings, chart lines, and date labels legible throughout, especially where the text switches between light and dark.
- Fix what you find first, and mention anything left unresolved.

### Present

- Describe each concept in a sentence or two: what changes, and what makes it worth scrubbing.
- Point out overlaps with existing themes.
- Recommend favorites with reasons, then ask which to build.

### Build

- After adding the picked themes, check them in the app at desktop, phone, and ultrawide sizes, and confirm that existing themes still render.
- Add a 400 by 250 `previews/<id>.webp` for each theme and update the theme count in `README.md`.
