# Jaganlal & Anju: 3D wedding invitation

A 3D website in the theme of the invitation video (temple doors, Lord Venkateswara and the gold thaali, groom, bride, tying the thaali, garland at the venue, reception, save the date, lotus pond, wishes).

## See it on this computer
Double-click **Open preview.bat** (needs Node.js). It opens http://localhost:4173/.
Opening `index.html` directly shows still pictures only, because browsers block 3D files opened straight from a folder.

## Publish
Upload these: `index.html`, `style.css`, `app.js`, `stage.js`, `og.jpg` and the whole `assets` folder.
If the address is not `grandlia.pages.dev/wedding/jaganlal-anju/`, change it in the 3 places near the top of `index.html` (used for the WhatsApp preview).

## Change things
| What | Where |
| --- | --- |
| Names, dates, places, phone numbers | `index.html` |
| Countdown time, wishes database, seconds per scene in the tour | first lines of `src/page.js` |
| Where people and decorations stand, camera moves | `src/scenes.js` |
| The 3D gold thaali | `src/thaali.js` |
| Colours and text style | `style.css` |
| Music | replace `assets/song.mp3` |

After changing anything in `src`, run `npm i three esbuild` once and then `node tools/build.mjs`.
If scenes change, the still pictures in `assets/still` (shown on phones without 3D) should be made again.

`tools/build-assets.mjs` makes the pictures in `assets/art` from the video project's layers; `tools/cut-photos.mjs` cuts the three pictures of the `new photos` folder (Tirupati, thaali, garland) out of their grey background; `tools/bake-door.html` is the 3D model of the temple doorway.
