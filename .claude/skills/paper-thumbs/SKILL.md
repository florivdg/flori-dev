---
name: paper-thumbs
description: Draw or redraw the cover image (thumbnail) of an article on flori.dev in the site's layered paper look. Use when a new read needs a cover, when an old cover should be replaced, or when a paper cover needs a change. Produces a 2400×1600 JPEG from a scene written in code.
---

# Paper covers for reads

Every cover is a scene in `scenes/<slug>.ts`: a function that returns an SVG,
built from the parts in `kit/`. `render.ts` photographs it with Chromium and
saves the JPEG. No image model is involved, so a cover can be changed later by
editing its scene.

| File           | What is in it                                                                    |
| -------------- | -------------------------------------------------------------------------------- |
| `kit/path.ts`  | Shapes from points: `cut`, `line`, `poly`, `box`, `ellipse`                      |
| `kit/paper.ts` | Colours, `day`/`night` light, `createPaper` (sheets, shadows, glow, text, grain) |
| `kit/world.ts` | Hills, firs, sky, stars, parcels, code sheets, flags, lantern, magnifier         |
| `kit/cast.ts`  | Cardboard robots and their arms                                                  |
| `kit/flori.ts` | Flori conducting (full length, with a face), from behind, asleep                 |
| `scenes/`      | One file per cover, plus `_cast.ts`, a sheet that shows the whole kit            |

## Steps

1. **Read the article**, not only its title. Find the one idea a reader should
   remember and turn it into a scene with something happening. If the article
   has a joke or a detail people will recognise (a number, a role, an object),
   put it in the picture. The caption and the text may refer to the cover, so
   search the article for "cover" and "image".
2. **Look before you draw.** Run
   `bun .claude/skills/paper-thumbs/render.ts _cast` and view
   `.paper-thumbs/_cast.png`. Also view the two or three newest covers in
   `src/assets/reads/`, so the new one fits in without repeating them.
3. **Write `scenes/<slug>.ts`**, where `<slug>` is the file name of the article.
   Start from the existing scene that is closest.
4. **Render and look:** `bun .claude/skills/paper-thumbs/render.ts <slug>`, then
   view both `.paper-thumbs/<slug>.png` and `.paper-thumbs/<slug>-crops.png`.
   Repeat until the checklist below holds. Expect three to five rounds.
5. **Save:** the same command with `--save` writes
   `src/assets/reads/<slug>.jpg`.
6. **Update the frontmatter** (`image.src`, `image.alt`, `image.caption`). The
   alt text says what is in the picture and starts with "Layered paper
   illustration of". The caption is one short, dry line, and optional.

If the user has not said what they want to see, pick the idea yourself and show
the result. Don't ask first.

## Composition

The site crops one picture in very different ways, so the middle has to work
alone. On the 2400×1600 canvas:

- **x 650–1750, y 170–1080** holds everything that is needed to get the idea.
  The home page shows about that much, and its text bar covers the rest.
- **x 420–1980** is what the share image shows (`src/og/`), at full height.
  Nothing important left or right of it. If the subject has to sit at one side,
  add the cover to `focus` in `src/og/cards.ts`.
- What the caption talks about stays above y 1090. On phones the caption covers
  the rest of the article's cover.
- The sides and the bottom are for extras: trees, a tent, stones, grass.
- One clear main motif, readable at 300 px wide. Two or three things may happen
  around it. If characters overlap by accident, spread them out.

## Look

- Scenes are cut from coloured paper: flat shapes, one soft shadow per sheet, a
  thin lit edge, light from the upper left. No outlines, no neon, no glass, no
  glowing grids, no 3D.
- Use `colors`, and `lighter`/`darker` for shades of them. Shadows go toward
  plum, never toward grey or black. Vary the sky between covers that will stand
  next to each other (lavender day, night, sunset).
- `lift` 1 for small parts, 2 for normal sheets, 3 for what is in front. Parts
  of one object belong in one `group`, so they share a shadow.
- The world is the same as on the other pages: hills, firs, a small house.
  Never a big city.
- Robots are cardboard. Give each a head shape and colour of its own. The one
  with the crown decides; the one in the coral hood is the critical reviewer.
- Keep lettering to a word or a number, in the display font (`p.text`).
- Never flip anything that has lettering on it.

### Flori

Bald, full dark beard, black glasses, lilac hoodie, smartwatch. The head is
fairly large, the body slim and never the main thing in the picture. Reuse the
figures in `kit/flori.ts` and add new poses there. Where Flori is the main
figure, show the face and give each arm its own pose: a large figure from
behind, cut off at the waist, with mirrored arms, looked wrong. Don't draw other real people.

**Hands go wrong most often.** Count the fingers, check which side the thumb is
on, and check that a hand really holds its object: something in front of it,
something behind. Crop to each hand at 2× or more before you call it done.

## Checklist

- [ ] The idea is clear in the "home, narrow" crop, above the text bar
- [ ] Nothing important is cut off in the "share image" crop
- [ ] Hands, faces and lettering checked up close
- [ ] Nothing floats: everything on the ground has a shadow (`p.ground`)
- [ ] No sheet ends in mid-air inside the picture
- [ ] The alt text matches the final picture
- [ ] `bunx prettier --write` on the scene, the kit files and the article (if
      Prettier rewrites unrelated parts of the MDX, keep only your lines)

Useful parts that other covers could need belong in the kit, and on the
`_cast.ts` sheet. Changing an existing part does not change saved covers, but it
does change them the next time they are rendered, so prefer adding an option.
