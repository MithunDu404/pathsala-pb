# Review: গণিত অধ্যায় 1 (`src/content/math/1/lessons.yaml`)

## Changes per lesson
- `math-1-l1`: Added book numbers (5×4×3) to c1/c4, fixed `[[rectangle]]` grammar in c1, standardized `মিটার`/`বর্গমিটার` and plain `×`.
- `math-1-l2`: Removed invented `L, B, w` from c1/c3/c4/q1; added figure numbers to c1/c3/c4; added c6 (edge paths, Sophia p4) and q6 (David p4, Mihir p6).
- `math-1-l3`: Added concrete examples to c1/c3; added c4 (square side scaling, Q7 p6) and q6 (Q7 square + Q5 Papiya's land); renumbered worked to c5.
- `math-1-l4`: Removed invented `d` from c3/c4/q1/q3/q5; defined `n` in words on first use in c1 (`n = 1, 2`) with number checks before formulas.
- `math-1-l5`: Defined `x, y, z` in words on first use; split c3 into c3 (like/unlike terms) and c4 (bracket sign flip); renumbered worked to c5; added q6 (Q2, Q7(i)).
- `math-1-l6`: Replaced unbookish `a,b,c,d` in c1 with `(2x+4)(x-5)` matching `fig-area-card`; split c3 into c3 (index laws) and c4 (monomial division); added q6 (Subir p9, Q7(iv)).
- `math-1-l7`: Split c1 into c1 (square identities, `10+2` check) and c2 (`a²−b²`, `50²−1²` check); added c5 (`9(ii)` & `11(iii)`); added `x⁴+1/x⁴=194` to c6; updated q3.
- `math-1-l8`: Standardized `সেমি.`; split c4 into c4 (square) & c5 (rhombus) with all p16 properties; added c6 (minimum info) & q6 (Q5, Q9 `ROAD`, Q10 `GOLD`).
- `math-1-l9`: Added book examples to c1/c3; added 4-set-square rhombus (`Q1(iv)`) to c4; added c5 & q6 for set-square angles (`Q1(v)` p20); fixed kite wording in q1.
- `math-1-l10`: Moved bold terms to end of c1–c4; added c5 & q5 for compass angles (`Q2` p20) and q6 for paper-fold diagonal check (`Q1(ii)/(iii)` p19).

## Figure requests
- `fig-algebra-cards`: bottom pill red square (`x=136`) overlaps "নীল 1 + লাল 1 = 0"; separate squares and text so there is no overlap.
- `fig-path-inside` (stage 2, `fig-path-inside-1.png`): left label `(20 + 2×3)` lacks `= 26 মি.` in the screenshot; keep `= 26 মি.` inside the viewBox.
- `fig-scale-area` (stage 3, `fig-scale-area-2.png`): `480 বর্গসেমি.` overlaps the dashed horizontal line of the `15×8` box; nudge label below the dashed line.
- `fig-grid-area`: `fig-grid-area.png` shows 6 full / 4 more / 6 half / 6 less while `FigGridArea.tsx` computes 12 / 4 / 4 / 6; refresh screenshot after figure edits settle.
- `fig-paper-fold` (stage 4, `fig-paper-fold-3.png`): `60°` label crosses the `AE` dashed crease; nudge slightly clear of the line.
- `new figure for math-1-l2-c6`: Sophia's `15 সেমি. × 8 সেমি.` yellow sheet with `2 সেমি.` black strips along top and right edges (`13 × 6` yellow left).
- `new figure for math-1-l6-c1` (or stage 2 of `fig-area-card`): 4-part area split diagram (`(x+3)(x+2) = x²+3x+2x+6`) to support `math-1-l6-q4`.
- `new figure for math-1-l9-c4 / c5`: set-square pairings (2×`45-45-90` square, 2×`30-60-90` rectangle, 4×`30-60-90` rhombus; and `45° + 60° = 105°`, `90° + 30° = 120°`).
- `new figure for math-1-l10-c5`: compass arcs for `60°`, `120°`, and angle bisections for `90°` and `75°`.

## Uncertainties and notes
- `p004.png` (David's drawing): only the middle strip is labelled `5 সেমি.`; treated the left edge strip as `5 সেমি.` too per p3 text ("সমান চওড়া রাস্তা") and stated full `21 সেমি.` height explicitly in `math-1-l2-q6`.
- `p005.png` Q1 (8 grid shapes) and `p013.png` Q10(ii)/(iii), Q14, Q16(iv)–(vi): represented by core patterns rather than separate questions due to the 6-question per lesson schema limit.
- `npm run validate` exits 1 only from a pre-existing control-char error in `src/content/science/1-1/lessons.yaml` (`sci-1-1-l1-c6`); `math/1` has zero validation errors.
