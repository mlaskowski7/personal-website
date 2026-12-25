# Design

## Idea

The site is a water polo pool. Mateusz played for about 10 years, so the first screen is a goal on open water with the Warsaw skyline behind it, and visitors can take shots. The sea turns into the pool below, where each job is a swim lane on a shared time axis. The page ends on a close-up of the ball.

The Aviator (EPIC Agency) inspired the rolling sea, the day and night moods, and a toy scene that plays at once. The scene, the ball and the keeper are original.

## Who it is for

1. Recruiters and hiring managers check the current role, the history and the resume.
2. Engineers check whether a skill has work behind it.
3. Collaborators find the email address.

Every fact is in the page HTML. Nothing waits for the game, an intro or an animation.

## Directions considered

| Direction | Why it was not chosen |
| --- | --- |
| Refined code editor | It keeps the costume that hides the content behind tabs and typing. |
| Poster of type on one color | It reads fast but has nothing to play with, which the reference asks for. |
| Water polo pool | Chosen. It belongs to this person only, and lanes explain overlapping jobs. |

## Color

Tokens are at the top of `app/globals.css`, in OKLCH, with a separate dark palette.

- Pool blue fills the header, the hero and the experience section.
- Ball yellow marks the main action, a current job or the selected skill. It is never decoration.
- Neutrals are tinted toward the pool hue.

## Type

Sofia Sans for text and Sofia Sans Extra Condensed for headings. It is one family in two widths, it covers Polish, and the condensed width reads like a tournament poster.

## Motion

- The ball drops into the water once on load. That is the one authored moment.
- Lanes open in 260 ms. Buttons press in 160 ms. Sections do not animate on scroll.
- The scene stops off screen, has a pause button and starts paused when the visitor asks for reduced motion.
- Without WebGL or JavaScript, the hero is a CSS sky and all content stays readable.

## Updating content

All content is in `lib/constants.ts`. A job without an `endDate` counts as current. The time axis, the skill finder and the sitemap follow from that file.
