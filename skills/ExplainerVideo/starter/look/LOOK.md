# Look guide

Fill this in before building any still. Every page, every motion choice and the voice follow it, so the film looks like one piece of work. The values below describe the starter's example look (a light, warm theme for a fictional weekly-report product). Replace them with your own.

## 1. Audience and tone

- **Audience:** team leads who assemble a weekly report by hand.
- **Tone:** calm and practical. Short statements, no hype.
- **One sentence the viewer should remember:** "The report is ready without spending the afternoon on it."

## 2. Frame

- **Size:** 1920x1080 at 30 fps. For vertical video use 1080x1920; for square use 1080x1080. Change `--width`/`--height` on every tool and the `html, body` size in `theme.css` together.
- **Margins:** 96px left and right, 64px top for the brand mark. Keep all text inside them.

## 3. Colour

| Role | Variable | Value | Use |
|---|---|---|---|
| Background | `--bg` | `#F6F3EE` | Every stage |
| Text | `--ink` | `#1D2330` | Headlines, card text |
| Secondary text | `--muted` | `#5B6474` | Sub lines, labels, URL |
| Accent | `--accent` | `#0F8A7E` | One phrase per headline, buttons, positive chips |
| Warning | `--warn` | `#B4570B` | Items that need attention |
| Card | `--card` | `#FFFFFF` | The focal card |

Rule: one accent colour, used sparingly. If everything is highlighted, nothing is.

## 4. Type

- **Font:** Segoe UI, a system font, so capture never waits on a network download. If you use a brand font, put the `.woff2` file in the project and load it with `@font-face`.
- **Headline:** 96-116px, weight 800, at most two lines and about eight words per line. One accent phrase per headline (`<em>`).
- **Kicker:** 28px, uppercase, tracked, accent colour. Optional.
- **Sub line:** 40px, muted. One sentence.
- **Smallest text on screen:** 26px. Anything smaller is unreadable on a phone.

## 5. Layouts

- **Hook:** one statement, left aligned, nothing else on screen.
- **Point:** headline on the left, one focal card on the right, tilted about 9 degrees.
- **Close:** headline, one call-to-action button, the URL underneath.

Rule: one focal element per beat.

## 6. Motion

- **Entrances:** fade in while rising 24-50px, ease-out, 0.4-0.7s, staggered 0.25-0.3s.
- **Card:** settles into place (rises and tips back from a slight forward lean). No bounce.
- **Numbers and lists:** count up; rows arrive one at a time.
- **Change of beat:** in the first half of a 0.6s overlap the outgoing content rises out while the next stage fades in; the next beat's entrances start right after.
- **Background:** the glow drifts slowly the whole time, so no frame is ever frozen.
- **Emphasis during a long hold:** a short glow on the accent phrase that returns to the still.

## 7. Voice

- **Voice:** OpenAI `tts-1-hd`, voice `nova`, no extra instructions.
- **Script:** one sentence per beat, written the way a person would say it. URLs spelled out ("example dot com").
- **Loudness:** about -16 LUFS integrated.

## 8. Do not

- Put more than one focal element in a beat.
- Use stock icons or clip art that the brand does not already use.
- Let any element hold completely still for more than about 4 seconds without something else moving.

---

## Other looks you can choose instead

The starter's look is one option. The tools and timeline work the same for any of these:

| Look | What changes |
|---|---|
| Dark stage with soft colour glows and a tilted product card | Dark `--bg`, bright accent, glow layers with more blur. |
| Flat paper cut-outs | Solid shapes with hard drop shadows, slight rotation on every element, no gradients. |
| Kinetic type only | No cards. Very large type, words arrive one at a time in time with the voice. |
| Product-UI led | Real product screenshots inside device frames, zooms into the part being described. |
| Line drawing | SVG strokes drawn on with `drawPath`, two colours, white background. |
| Monochrome with one accent | Greys only, one saturated colour for the single most important item per beat. |
