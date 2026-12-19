# Figures for বল ও চাপ (science 1-1)

Each figure is `src/components/figures/Fig<PascalName>.tsx` → YAML `visual: fig-<kebab-name>` (auto-registered by filename).
Pattern to copy: `FigSpringBalance.tsx` + helpers in `kit.tsx` (Figure, T, Arrow, Ground, Block, Spring, Vessel, Scale,
useStages, StageTabs, Show, colours `C`). Colour language: blue `C.push` = applied push/pull, purple `C.weight` = weight,
red `C.friction` = friction / opposing force, green `C.support` = support / reaction / buoyancy, `C.air` = air pressure.
Rules: viewBox width 360; Bengali labels ON the drawing next to the thing (fontSize ≥ 13); arrows anchored on the body
they act on, length proportional to size of force; stages are student-tapped (`useStages(n)`, no autoplay); caption = one
sentence per stage saying what to notice; numbers only from the book (transcript); no decoration, no mascots.
Small looping CSS classes available: `fig-flow` (dashed line flowing, for water jets/flow), `fig-pulse`, `fig-nudge`.

## Batch A
| id | card | what it shows |
|---|---|---|
| fig-force-effects | l1-c1 | 4 stages: (1) a ball at rest, push arrow → it starts moving; (2) moving ball, push against motion → slows/stops; (3) push from the side → direction changes; (4) press a ball of clay/sponge → shape changes. |
| fig-newton-laws | l1-c2 | 3 stages: (1) 1st law: cart at rest stays at rest; moving cart keeps moving with no net force (dotted trail); (2) 2nd law: same push on light vs heavy cart → light one's speed grows faster (longer speed arrows); (3) 3rd law: two children on skates push each other → both move apart, equal opposite arrows. |
| fig-fma | l1-c3 | Equation picture: 1 kg block, 1 N push arrow, speed arrows after 1 s, 2 s, 3 s growing by equal steps (1, 2, 3 m/s) → "প্রতি সেকেন্ডে বেগ 1 মি/সে করে বাড়ছে = ত্বরণ 1 মি/সে²". Side panel: weight of 1 kg ≈ 9.8 N arrow. |
| fig-hand-weight | l1-c4 | A weight held still on an open palm: purple weight arrow down, green hand-push arrow up, same length; caption: two equal opposite forces → net force 0 → no motion. Stage 2: hand moves away → only weight → falls. |
| fig-spring-two-sides | l1-c6 | A spring balance pulled by two hands from both ends with equal arrows (9.8 N each) vs. fixed to a wall and pulled by one hand; reading is the same in both (match the book's worked example in the transcript). |
| fig-static-kinetic | l2-c2 | Box on table with spring balance; 4 stages of increasing pull (0, 1×9.8, 2×9.8, 3×9.8 N on wood as in the book): red friction arrow equals blue pull while box is still; at the last stage the box slides (dotted motion trail) and label reads "চলতে শুরু". |
| fig-contact-area | l2-c4 | Same box pulled on its big face and on its small face side by side; identical spring-balance reading at the moment it starts moving; label: "স্পর্শতল বদলালেও সর্বোচ্চ ঘর্ষণ একই". |
| fig-rough-surfaces | l2-c5 | Magnified view of two touching surfaces as jagged edges that interlock; stage 2: an extra weight on top presses them deeper together → bigger red friction arrow. |
| fig-salt-water | l3-c1 | Two identical bottles filled to the same mark, plain water vs salt water, on two pans of a balance; salt-water side lower. |
| fig-density-cubes | l3-c2 | Three 1 cm³ cubes: water, (any other liquids the book's density table/text names), each with its mass in grams on a small scale; "একক আয়তনের ভর = ঘনত্ব". Use only densities stated in the transcript. |
| fig-oil-float | l3-c6 | Glass with water and mustard oil: oil layer on top; tap stage 2: equal-volume drops compared — oil drop lighter. |

## Batch B
| id | card | what it shows |
|---|---|---|
| fig-block-faces | l4-c2 | The same brick resting on sand on 3 different faces (side by side): same weight arrow each, dent deepest under smallest face; labels "ক্ষেত্রফল কম → চাপ বেশি". |
| fig-bottle-tub | l4-c5 | Tall narrow bottle vs wide tub, same hole height, liquid heights as in the book's worked example; jets drawn with `fig-flow`; the taller column's jet goes farther; label heights with a ruler line. |
| fig-all-directions | l4-c6 | A vessel/plastic bag of water with holes on bottom, sides and (if the book has it) top-ish; jets come out in every direction perpendicular to the wall; green arrows from inside all directions. |
| fig-density-pressure | l5-c1 | Two identical vessels at the same liquid height: water vs salt water (denser, coloured `C.salt`); hole at same depth; salt-water jet farther. |
| fig-connected-vessels | l5-c2 | Two vessels joined at the bottom by a pipe with a tap; stage 1 tap closed, levels different; stage 2 tap open, liquid flows (fig-flow) from higher to lower; stage 3 levels equal. Match the book (transcript p12–13). |
| fig-straw-finger | l5-c4 | A tube/straw dipped in water, finger closing the top; lift it: water stays inside; sky-blue air-pressure arrows pushing up at the open bottom; stage 2: finger removed → air pushes from top too → water falls. Match the book's description on p13. |
| fig-barometer | l5-c5 | Side by side: 10.3 m water column vs 76 cm mercury column (drawn to relative scale or with a broken axis), air-pressure arrows on the open dishes; label "দুটোই সমান চাপ"; mercury is denser, so shorter. |
| fig-floating-forces | l6-c1 | An object floating in water: purple weight down, green buoyancy up, equal; part under water shaded. |
| fig-push-down | l6-c3 | A ball pushed deeper into water in 3 stages: more volume under water → longer green buoyancy arrow, water level in the vessel rises. |
| fig-archimedes | l6-c4 | Stone hanging from a spring balance in air (reading higher) vs dipped in a full vessel (reading lower), overflowed water collected in a cup; "পাঠ কমেছে = সরে যাওয়া জলের ওজন". Use only book numbers if any. |
| fig-nail-bowl | l6-c5 | Iron nail sinks (small volume, little water displaced, weight > buoyancy) vs steel bowl floats (large hollow volume, more water displaced). Arrows compare. |
