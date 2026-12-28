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
| A pause button | Any `<button data-motion>`. |
