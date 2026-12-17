# "Dear Santa": scenario and image plan (Thu 17 Dec 2026, ~16:00)

The Christmas sequel to the pile of shame (12 Nov: our most commented post). Carousel, 7 slides. Draft
`2026-12-17-dear-santa`, builder `src/posts/dear-santa.ts` (`node tools/draft.ts dear-santa`), queries `shelf-santa` and
`santa-boxes`. Until the photos exist, each missing one is drawn as a labelled wireframe. Numbers below are from 17 Dec, 00:05.

| # | Slide | Data | Photo (ComfyUI) | Added by code |
|---|---|---|---|---|
| 1 | Coral poster "Dear Santa," running on into the letter: "I have 566 unsolved puzzles. Please bring 662 more." signed "One puzzler on MSP (we won't say the name)" (owner, 17 Dec) | one real pile and wish list, both public, not named | **A** writing desk from above, blank letter, fir, red pencil | handwriting |
| 2 | "43 749 puzzles are still waiting on your shelves" (39 179 on 12 November, "You had one job."); biggest pile 1077 | all collections | **B** dark wooden floor from above, fairy lights at the edges | 30 real boxes |
| 3 | "But you still want 9590 more": wish lists of 328 puzzlers who already have a pile | piles + wish lists | **C** endless blank paper roll down a navy wall and over the floor | the list in handwriting |
| 4 | "49% of the Christmas puzzles you own are still unsolved" (all puzzles: 36%) | 1221 of 2496 | **D** under the tree, empty floor, warm lights | real Christmas boxes with "% unsolved" labels |
| 5 | "What Santa hears most": top five, Disney & Pixar Color Palette on 57 wish lists | wish lists | none, the boxes are the picture | real boxes |
| 6 | "And what does Jan, the MSP tech guy, wish for?" "Our app is out on iPhone. The Android one is still waiting for Google." + "Android app approved by Google ASAP!!!" (owner, 17 Dec) | | **F** a note on the developer's desk, laptop edge, coffee | handwriting |
| 7 | "P.S. What is on your list for Santa?" + "P.P.S. We know it's a puzzle." (owner, 17 Dec; the send line is only in the caption) | | **E** sealed envelope, coral wax seal | |

## Rules for the photos

- AI makes only the empty scene. Every box is the real box picture, and all writing and numbers are code, so there are no invented
  puzzles and no garbled letters.
- One world for all six: dark walnut, navy, fir green, coral red, clean white, evening light. No people, no Santa figure.
- The words "puzzle" and "jigsaw" never go into a prompt. Any result with cut lines, fake text or melted objects is rejected; a
  scene with no good result goes out as a plain navy slide instead.

## The run

Lab SA1 (`content/labs/SA1/`, prompts in `make-jobs.mjs`): Z-Image Turbo Q8 (already on disk), 6 scenes × 2 seeds at 1360×1088, one at
a time, ~15 GB of memory. Earlier runs took about 3 minutes per image (at two thirds of this size). It starts only when no other
Claude Code session is working and Docker is idle (owner, 17 Dec: then Docker may be stopped); Docker is started again afterwards.

Then: pick one per scene, place the text and boxes, refresh the data, humanizer and lint, the three-model visual review, and the
owner's OK.

## Decision on the cover numbers

The first idea (biggest pile 1077, "bring 95 more") was dropped: that wish list is private, and the pile can be recognised on a public
profile. The query now only returns a pile whose unsolved list and wish list are both public.
