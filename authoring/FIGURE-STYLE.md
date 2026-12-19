# Figure style — পাঠশালা ৮

Every figure is a React SVG component `src/components/figures/Fig<Name>.tsx` (auto-registered as `fig-<name>`).
Building blocks: `kit.tsx` (Figure, T, Arrow, Dim, RightAngle, useStages/StageSteps, colours `C`) and
`art.tsx` (Lift, Chip, Callout, Badge, Panel, Liquid, Beaker, Wood, Grass, Sky, Cloud, Solid, Person + handAt).
Reference for the target quality: `FigRoomFloor.tsx`.

## See your work — always
With `npm run dev`, open `http://localhost:5173/#/dev/figure/<id>?subject=<subject>` at phone width and look at every stage
before you call a figure done. Redraw until it passes the checklist.

## What a good figure does
1. **One idea, seen at a glance.** The thing the page teaches is the biggest, brightest element; everything else is quieter.
2. **Real-world anchor first, abstraction on top.** A real room with walls and a door, then the grid; a real box on a
   wooden table, then the force arrows; a glass beaker with water, then the pressure arrows; a person who pushes.
3. **Solid, friendly objects.** Filled shapes with soft depth (`Solid`, `Lift`, `Beaker`, `Liquid`, `Wood`, `Grass`,
   `Sky`), not bare outlines. People with `Person` (never stick figures). Materials look like what they are.
4. **Readable labels.** Text ≥ 13 px (key numbers 15–17 px bold). Labels sit on `Chip`s or use `T halo` when they
   cross lines or fills. Use `Callout` to point at a part. Nothing overlaps, nothing is clipped, nothing touches an edge.
5. **Colour language** (from `C`): push/pull/action blue, weight purple, friction/opposing red, support/buoyancy/reaction
   green, air pressure sky, highlight amber (`C.highlight`, bg `#FEF3C7`) for the one key result. Maths: length blue,
   width green, the answer in the amber chip. Use at most 3 accent colours per picture.
6. **Numbers that match the page.** Every number and word comes from the page/book; the result chip states the result.
7. **Stages only for real sequences or comparisons** (`useStages` + `StageSteps onPick={setStage}`), 2–4 stages, short
   labels. Each stage's caption says what changed. No timers, transitions or animation.
8. **Layout**: viewBox width 360; height as needed (no empty bands); 8 px margin; group sub-pictures in `Panel`s when
   comparing side by side; align things on a grid; arrows start on the body they act on.
9. **Caption** (Figure `caption`): one or two short Bengali sentences — what to notice, not a repeat of the labels.
10. **Western digits**, Bengali words, English only where the book uses it (and for English-subject figures).

## Checklist before done
- [ ] Looked at every stage's PNG. Key idea obvious in 2 seconds.
- [ ] No overlap / clipping / text over lines without chip or halo / text < 13 px.
- [ ] Real objects look solid and recognisable; people are `Person`.
- [ ] Numbers and words match the page that uses the figure (`visual: fig-…` in the lesson YAML).
- [ ] `npm run typecheck` passes.
