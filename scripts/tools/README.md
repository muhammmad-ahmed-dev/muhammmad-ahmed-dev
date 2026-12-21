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
