# portrait

`scripts/data/portrait.json` holds the engraved lines of the hero portrait. It is made once from a photo,
not on every build, because it needs OpenCV:

```sh
pip install opencv-python-headless numpy
python scripts/tools/segment.py photo.jpg mask.png                      # GrabCut: person vs background
python scripts/tools/engrave.py photo.jpg mask.png scripts/data/portrait.json
```

Each row is stored twice, facing the camera and turned a few degrees. The card moves between the two.

`scripts/data/layers.json` holds short excerpts copied from the repos named in `content.layers`.
