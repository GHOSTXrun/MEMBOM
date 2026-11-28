# MEMBOM

MEMBOM gives forgotten memes a second life. Its name combines meme and bill of materials. Each case traces the original material and its credits, then invites a community remix. Chrome Frog is the original studio specimen for the first case.

[白皮书与上线流程](WHITEPAPER.md) · [Chrome Frog source sheet](chrome-frog-source-sheet.json)

## Preview

Extract the whole archive and open `index.html` in a browser. Select **Take the challenge** to name five parts of Chrome Frog, reveal each source and see your score. Use **Propose a remix** to prepare a public GitHub issue draft with a replacement and its source credit. Use **Nominate an old meme** to prepare a GitHub issue draft for the next case. Choose **Open workbench** to assemble your own source sheet and export it as JSON.

## GitHub Pages

Upload the extracted files and the `assets` folder to the root of your Pages publishing branch. The project is static and requires no build step.

## Project files

- `index.html` holds the page structure and English copy.
- `style.css` controls the layout and visual design.
- `app.js` powers the specimen explorer, local drafts and JSON export.
- `assets/MEMBOM-logo.png` is the original square frog logo.
- `assets/` also contains the website icon, hero artwork and specimen sources.
