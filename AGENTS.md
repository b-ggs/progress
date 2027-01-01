# Agent instructions

## Theme motif

Every theme shares one idea: it is always moving, bleak at the all-time highest fat mass (weight × body fat percentage) and beautiful at the lowest. "Heavy" and "light" below refer to fat mass. New themes must follow it, whether they portray a scene or abstract art.

- **Constant motion:** Something moves at every check-in, even when nobody is touching the page. Scenes have drifting clouds, waves, or birds; abstract themes have rippling strands, traveling pulses, or a moving sheen. Bleak doesn't mean still.
- **Bleak when heavy:** Drain the color and light, and make the mood cold, stormy, dark, or sparse. Lighthouse is in a storm and Afterglow fades to gray. It should still look deliberate and well composed, not broken or disabled.
- **Nice when light:** Bring in color, light, and life. Lighthouse gets calm seas, sun, and sailboats; Strata's layers grow deeper and brighter.
- **Gradual change:** Follow the shown check-in's position between the all-time highest and lowest fat mass, using `sceneProgress()` in `app.js`, which is curved to stay gloomy at 25% body fat and above, so every check-in in between has its own look. Ease between check-ins instead of jumping.

Abstract themes need the same emotional range as scenes. Express it through color, brightness, depth, density, or energy, and go beyond a small shift in tint. The two extremes should be easy to tell apart at a glance.

### Mood ranges

Build each theme around these ranges of the `sceneProgress()` score. The body fat figures are approximate because the score also depends on weight.

| Score | Body fat | Mood | Nice, as an example |
|---|---|---|---|
| 0–0.18 | 26% and up | Bleak at the top of the range, and clearly worse toward 0 | Full storm, empty beach |
| 0.18–0.40 | 23–27% | Still gloomy, easing slightly | Overcast |
| 0.40–0.62 | 21–23% | Improving, with plenty left to gain | Clouds breaking, first beachgoers |
| 0.62–0.86 | 18–21% | Warm and lively | Warm light, busier beach |
| 0.86–1 | Under 18% | The best the theme has to offer | Full sun |

- 25% body fat should feel dissatisfying. Check-ins there score up to about 0.30, so keep everything below that bleak, without a pretty sunrise or cheerful color.
- Scores below 0.18 need visibly worse states, not just a slightly darker version of the same scene. 26%, 30%, and 38% body fat should be easy to tell apart. The curve squeezes these check-ins together (30% scores about 0.08), so drive these states with `sceneTools.severity(progress)`, which rises evenly from 0 at a score of 0.18 to 1 at the all-time high. Keep 0.18 fixed instead of tying it to the latest check-in.
- The current goal (190 lb at 22%) scores about 0.43. It's a milestone, not the ideal, so make it a clear step up from the gloom and save the best scenery for leaner check-ins.
- These are guideposts, not a fixed number of steps. Add intermediate states within or between the ranges when a theme needs them, and blend between states.

### Smooth across the whole range

Calculate the scene directly from the score, from 0 to 1. Any change in the score, however tiny, shifts the scene by a matching tiny amount. Going from 0.18 to 0.1800001 counts, even though the screen will usually round it to the same pixels.

- **No thresholds:** Don't swap images, switch stages, or start timed fades when a score crosses a line. The mood ranges above describe how the scene should feel, not where it should switch. An effect may begin partway through the range if it grows from nothing.
- **One exception:** Readings and chart lines may flip between light and dark at a fixed score, because fading between the two can leave them unreadable against the sky.
- **Even pacing:** Each pound of fat lost should change the scene by about the same amount, with no flat stretches, sudden jumps, or crowded middle. The score is cubed, so equal steps in score aren't equal pounds. Pace changes above 0.18 by the cube root of the score, as `sceneTools.severity(progress)` does below it.
- **No added clutter:** Get smoothness by blending and retiming the art that's already there. Don't add objects, events, or details to mark progress. The best check-in should be no busier than the rest.
- **Check it:** Step through the range in quarter pounds and compare frames. Look closely at the halfway points for ghosting, muddy colors, and hard-to-read text.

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
