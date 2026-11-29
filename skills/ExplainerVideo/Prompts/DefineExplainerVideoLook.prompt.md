# Define the look of an explainer video

Use this before building any still. The output is a look guide (`look/LOOK.md`), a matching `stills/theme.css`, and one approved style frame (the hook still). The look belongs to this video: derive it from the audience, the brand and the message. Do not default to the starter's light theme, or to the look of a previous video, unless it genuinely fits.

## 1. Gather inputs

Find these before asking the user; ask only for what you cannot find:

- **Brand assets:** logo, colours, fonts. Check the product's website or repository CSS (search for `--` colour variables, `font-family`, `@font-face`). Use the real values.
- **Audience and setting:** where it will play (sales call, social feed with sound off, website hero, internal training). Sound-off feeds need the on-screen text to carry the message alone.
- **Tone:** for example calm and clinical, energetic, premium, plain and practical.
- **What the product looks like:** if there is a real UI, showing it is usually more convincing than abstract shapes.
- **References** the user likes, if any. Describe what you take from them (pacing, colour, type) rather than copying them.

## 2. Pick a look family

Choose one, or combine two deliberately. Write down why it fits this audience.

| Family | Suits | Key traits | Motion |
|---|---|---|---|
| Light and warm (the starter) | Business tools, calm explanations | Off-white background, one accent, white cards with soft shadow | Fade-and-rise, card settles, counts |
| Dark stage with glows | Product launches, tech, premium | Near-black background, coloured light glows, bright accent, tilted focal card | Slow push-ins, glows breathe, cards tip into place |
| Flat paper cut-outs | Friendly consumer products, education | Solid shapes, hard shadows, slight rotations, textured background | Snap in with small overshoot, elements slide on and off like paper |
| Kinetic type only | Social feeds, manifestos, short promos | Very large type fills the frame, two or three colours | Word-by-word reveals locked to the voice |
| Product-UI led | Software demos, onboarding | Real screenshots in device frames, highlight boxes | Zoom into the part being described, cursor moves, highlights draw on |
| Line drawing | Processes, diagrams, how-it-works | SVG strokes on plain background, two colours | Strokes draw on (`drawPath`), labels fade in |
| Monochrome with one accent | Serious topics, finance, healthcare | Greys only, one saturated colour for the single key item per beat | Minimal: fades, one move per beat |

## 3. Decide the specifics

Record every decision in `look/LOOK.md`, using the starter's file as the template (audience and tone, frame, colour table, type scale, layouts, motion, voice, things to avoid):

- **Frame:** size and safe margins. All text stays inside the margins.
- **Colour:** background, text, secondary text, one accent, optional warning colour, card/surface. Check contrast: body text needs at least 4.5:1 against its background; large headlines at least 3:1.
- **Type:** one font family (two at most). Headline size 90-130px at 1080p, sub line about 40px, nothing smaller than 26px. Use system fonts or ship `.woff2` files in the project; capture must never depend on a network font.
- **Layouts:** one per beat type (hook, point, proof, close). One focal element per beat.
- **Motion vocabulary:** entrance style, easing, durations, how beats change, what moves during long holds. Keep it consistent: the same kind of element always moves the same way.
- **Voice:** provider, model and voice, chosen with `ToNarrateExplainerVideoSkill`. The voice should match the tone (a premium dark look with an excitable voice feels wrong).

## 4. Write theme.css

Put colours and fonts in CSS variables at the top of `stills/theme.css`, then the shared classes and one block per layout. Keep the class names the timeline uses (`.stage`, `.glow`, `.brand`, `.kicker`, `h1 .line`, `h1 em`, `.sub`, `.card`, `.row`, `.chip`, `.cta`, `.url`) or update `film.js` to match. Remove styles the video does not use.

## 5. Prove it with one style frame

1. Build the hook still with real copy.
2. Run `npm run stills` and look at `out/stills/1-hook.png` (use `ToAskModelViaBuffalyRuntime` with an image part, provider `openai`, to check legibility, balance and clipping).
3. If the user is involved, send that one frame for approval before building the other beats. A look change after all stills exist means redoing them.

## 6. Keep it consistent

When building the remaining stills, check each against `LOOK.md`: same margins, same brand position, accent on one phrase only, same type sizes for the same roles. If a beat needs an exception, record it in `LOOK.md` with the reason.
