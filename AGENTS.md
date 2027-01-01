# Agent instructions

## Theme motif

Every theme shares one idea: it is always moving, bleak at the all-time highest fat mass (weight × body fat percentage) and beautiful at the lowest. "Heavy" and "light" below refer to fat mass. New themes must follow it, whether they portray a scene or abstract art.

- **Constant motion:** Something moves at every check-in, even when nobody is touching the page. Scenes have drifting clouds, waves, or birds; abstract themes have rippling strands, traveling pulses, or a moving sheen. Bleak doesn't mean still.
- **Bleak when heavy:** Drain the color and light, and make the mood cold, stormy, dark, or sparse. Lighthouse is in a storm and Afterglow fades to gray. It should still look deliberate and well composed, not broken or disabled.
- **Nice when light:** Bring in color, light, and life. Lighthouse gets calm seas, sun, and sailboats; Strata's layers grow deeper and brighter.
- **Gradual change:** Follow the shown check-in's position between the all-time highest and lowest fat mass, using `sceneProgress()` in `app.js`, so every check-in in between has its own look. Ease between check-ins instead of jumping.

Abstract themes need the same emotional range as scenes. Express it through color, brightness, depth, density, or energy, and go beyond a small shift in tint. The two extremes should be easy to tell apart at a glance.

With reduced motion on, hold the art still but keep the change from bleak to nice.

## Scene design

- When given a photo, revisit it during each revision. Preserve what makes the place recognizable, including the terrain, how structures sit in it, and what people actually do there.
- Fill the whole viewport on desktop and phone. Work the readings and chart into quieter parts of the scene, such as sky and water. Keep the full vertical composition on phones. Extend the surroundings or draw more scenery on wider screens without stretching the art.
- Build depth with overlapping layers. Let trees and rooftops partly hide roads and moving objects. Keep perspective, scale, and lighting consistent across layers, especially when combining concepts.
- Favor small, believable moments of life. Let activity build as the scene brightens. Check that the weather and light affect the foreground, distant scenery, and moving details together.

## Adding themes

Show new themes as interactive mockups before adding them to the app. Don't add one until it has been picked.

### Mock up

- Build one self-contained HTML playground outside the repo and show it inline in the conversation. If that isn't possible, give the file's full path.
- Show one large live scene with the date, readings, and chart lines in place, so legibility is judged along with the art.
- Use the real check-ins from `checkins.js`. Put a slider below the scene that runs from the heaviest check-in to the lightest.
- When there are several concepts, add a grid of named thumbnails that switch the scene and follow the slider. Caption the scene with its two extremes, such as "Bare branches → Full bloom".
- Animate the scene, and hold it still when reduced motion is on.

### Check before showing

- Check the heaviest, middle, lightest, and latest check-ins on desktop and phone. Include a tall, narrow viewport around 393 × 1024 and a short one around 320 × 568. Look for distorted proportions and clipping.
- Inspect the art at full size for floating details, exposed background gaps, and seams. Watch moving objects pass behind and emerge from foreground features.
- Keep readings, chart lines, and date labels legible throughout, especially where the text switches between light and dark.
- Fix what you find first, and mention anything left unresolved.

### Present

- Include full-resolution desktop screenshots that can be opened and zoomed on a phone. For comparisons, use the same check-in, viewport, and animation position so the design changes are easy to see.
- Describe each concept in a sentence or two: what changes, and what makes it worth scrubbing.
- Point out overlaps with existing themes.
- Recommend favorites with reasons, then ask which to build.

### Build

- After adding the picked themes, check them in the app at desktop, phone, and ultrawide sizes, and confirm that existing themes still render.
- Check the lighting and motion in Chromium and WebKit. Verify that reduced motion freezes the scene at the selected check-in.
- Profile idle CPU with motion on and off. Cache expensive static art, isolate moving regions, and aim for 24–30 fps during idle animation. Keep scrubbing responsive.
- Add a 400 by 250 `previews/<id>.webp` for each theme and update the theme count in `README.md`.
