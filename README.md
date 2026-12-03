# Look How Far This Little Plane Flew

A small animated gift for a sister: a notebook that opens into seven chapters, followed by a letter. Vanilla HTML, CSS and JavaScript with Vite. Everything is drawn locally; no external services are used at runtime.

```sh
npm install
npm run dev      # open the URL Vite prints
npm run build    # production site in dist/
```

## Make it yours

Edit the `GIFT` object at the top of `src/main.js`:

- `sisterName` / `senderName`: the names used in the scenes and the letter.
- `photos.keepsake` / `photos.letter`: the photo beside the notebook and the one tucked into the letter. To use pictures from her Instagram, save them into `public/photos/` and point these paths at them (for example `"/photos/graduation.jpg"`).
- `chapters`: titles, places, labels and captions.
- `letter`: paragraphs, with `{sister}` and `{sender}` placeholders.

The scenes are in `src/scenes/` (`early.js` for chapters 1–3, `later.js` for 4–7). Each scene is an inline SVG drawing plus a list of timed keyframe tracks. Chapter length and the reduced-motion still frame are set next to each scene, because they depend on its choreography.

## How it plays

- One clock drives everything. Each scene's animations are paused Web Animations seeked to that clock, so pausing, page turns, chapter jumps and reduced-motion stills all use the same timeline.
- Chapters hand off with a page turn. The outgoing page turns away frozen exactly where it was, while the next chapter is already playing underneath. A tap during a turn finishes the turn instantly and responds right away.
- The paper plane is recognisable by its crooked wing tip. It peeks out of the closed notebook, gets folded slightly wrong in chapter 1, picks up a purple ink stain in chapter 2, and unfolds along the same creases in chapter 7.
- Her blue scarf (from the keepsake photo) turns up in every chapter.

## Controls

- Tap or click the page to pause or continue; **Space** does the same.
- **← / →** or the chapter marks: revisit any chapter. On the last chapter, → goes to the letter.
- **✉** skips straight to the letter; **↺** replays from the cover.
- At the end, the envelope addressed to “Sis.” opens with a tap, a click or **Enter**.
- The letter shows its first line straight away and reveals the rest gradually. **Show full letter** works immediately. Replay is at the bottom, under the signature.
- With reduced motion, each chapter is a composed still and the pages are turned by hand.
- Switching browser tabs pauses the story.

The handwriting font is Caveat (SIL Open Font License, see `public/FONT-LICENSE.txt`).
