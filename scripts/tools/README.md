# portrait

`scripts/data/portrait.json` holds the engraved lines of the hero portrait. It is made once from a photo,
not on every build, because it needs OpenCV:

```sh
pip install opencv-python-headless numpy
python scripts/tools/segment.py photo.jpg mask.png                      # GrabCut: person vs background
python scripts/tools/engrave.py photo.jpg mask.png scripts/data/portrait.json
```

Every line sits exactly where the photo has it. The card slides lines in and scans over them, but never bends them.

`scripts/data/layers.json` holds short excerpts copied from the repos named in `content.layers`.

`scripts/data/devscope-files.json` is the city of the DevScope AI card: bytes per C# and Razor file, by folder,
taken from the repo's file tree.

Pages shown on the cards are captures of the public sites (`client-*.webp`, `ratekaro.webp`, one section per
stop, stacked) or the screenshots in the app's own repo (`cerberus-*.webp`, `devscope-*.webp`).
`quantum-login.webp` is `frontend/index.html` of Quantum_Vault, opened without its backend.

# Bayaan AI

The character on the card is the one in the app, moved by the app's own player and recordings. She is filmed once,
in a hidden browser, and packed onto one sheet:

```sh
node scripts/tools/bayaan-film.mjs <folder of the app> <folder with puppeteer-core and three> <film folder>
python scripts/tools/bayaan-pack.py <film folder>       # needs numpy and Pillow
```

This writes `bayaan-signer.webp` and the way of her finger tips in `bayaan.json`. The Urdu captions in that file are
outlines of Noto Nastaliq Urdu (OFL), because an image cannot load the font. The rings, the hem and the pages
(`bayaan-*.svg`, `bayaan-home|sign|meet.webp`) are files from the app's repo. English and Urdu captions are what its
grammar returns for these four signs, one after the other.

The signs were recorded by the Hamza Foundation Academy for the Deaf, Lahore (CC BY 4.0). The character is from
Microsoft Rocketbox (MIT).

# Elevate UI

Everything on the card is measured. The film tool runs a real audit of the bad test page and of the example page in
the repo, notes the number, place and score of every fault, and photographs the example page at three sizes with its
drill at every metre:

```sh
node scripts/tools/elevate-film.mjs <folder of elevate-ui> <film folder>    # needs its dependencies and Chrome or Edge
python scripts/tools/elevate-pack.py <film folder>                          # needs Pillow
```

This writes `elevate.json` and `elevate-*.webp`. The score that falls during the scan is Elevate's own formula over the
faults found so far. Rules and tests are counted in the repo (`src/engine/rules.ts`, `npm test`).
