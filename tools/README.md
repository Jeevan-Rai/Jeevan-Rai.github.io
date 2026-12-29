# Building blocks

Run `node tools/build.mjs` after adding a post or changing a page. Preview with `node tools/serve.mjs`.

| Want | Do this |
| --- | --- |
| A 3D scene on any page | Add `data-scene="stack, layers, skills, kronos, book, chip, moon or popup"` to the element. `assets/js/scenes.js` loads it only when it is about to be seen. |
| A new scene | Write `assets/js/name.js` with a default export that takes the element, and list it in `scenes.js`. `core.js` has the 3D drawing (`isometric`) and the shared loop (`tick`), which stops off screen, on Pause motion and with reduced motion. |
| A new pop-up | Add a function to `POPUPS` in `popups.js`. It works in the book and on cards. |
| Scroll motion | Cards and sections get it already. Add `data-reveal` to anything else, or `data-reveal="off"` to skip it. |
| A new project page | One `case(...)` and one `card(...)` in `tools/pages.py`. |
| A new essay | Add it as before. The build adds the photo or a pop-up to its card, WebP images, share data, search and sitemap. |
| Change a colour everywhere | Edit `assets/css/theme.css`, then run the build. It copies the values into `site.css`, `blog.css`, `metal.css` and the book. |
| A silent video | Copy `CLIP` in `tools/pages.py` (`data-scene="clip"`). It downloads only when it is about to be seen. |
| A pause button | Any `<button data-motion>`. |

## 3D worlds in the essays

- `assets/js/worlds/name.js` is one world: its chapters (`steps`: the words, the button, the camera), what a tap does (`act`, `tap`) and the movement (`tick`).
- `assets/js/kit3d.js` has the parts to build one from: boxes, lamps, palms, people, garlands, rain and labels. `assets/js/worlds/scrambler.js` is the motorcycle, ready to reuse.
- `assets/js/stage.js` does the rest: camera, drag, light, pause, and moving the scene beside the text on wide screens and into the chapters on tablets and phones.
- To give an essay a world, add one line to `WORLDS` in `tools/build.mjs`: the page, the world, the headings where a chapter starts, and the flat pop-up for browsers without WebGL. The build adds the markup. The words of the essay are never touched.
- `assets/vendor/three.js` is three.js cut down to what is used. To rebuild it: `npm i three esbuild`, then `npx esbuild tools/three-entry.js --bundle --format=esm --minify --outfile=assets/vendor/three.js`.
