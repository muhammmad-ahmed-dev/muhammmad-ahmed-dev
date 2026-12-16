# portrait

`scripts/data/portrait.json` is the pixel grid behind the hero portrait. It is made once from a photo,
not on every build, because it needs OpenCV:

```sh
pip install opencv-python-headless numpy pillow
python scripts/tools/segment.py photo.jpg mask.png          # GrabCut: person vs background
python scripts/tools/pixelize.py photo.jpg mask.png scripts/data/portrait.json preview.png \
       106 30 250 96 8 0.0 1.6 0.45                         # crop x y size, grid, levels, sharpen, clahe, beard lift
```

The crop box, the eye and beard regions are tuned for the current profile photo.
