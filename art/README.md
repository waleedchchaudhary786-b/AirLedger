# How Ghutroo is painted

He is a flat picture that looks solid. These scripts sculpt him, light him and photograph every piece once, in Blender. The site only ever loads the finished pictures in `src/me/art/`, and `src/me/Bird.ts` puts them together.

```bash
pip install bpy pillow numpy OpenEXR   # Blender as a Python module
sh art/make.sh                 # about an hour and a half on two processor cores
```

- `geo.py`, `bird.py`: his shape, colours (`PAL`) and the materials.
- `plumage.py`: about 3,000 feathers, each with a dark root, a shaft and a pale edge, the silk of his neck, his wings and tail, and the down.
- `parts.py`: beak, eyes, and feet with their scales and claws.
- `scene.py`: the light and the camera.
- `wear.py`: the mask, topi, goggles, muffler, garland and letter. Clothes that can be dyed are painted twice, white and black, and the site mixes the two.
- `bake.py <parts>`: photographs the pieces from eleven angles between his side and his front. He is lit once. The other four plumages are made from the same light by changing only the colour under it.
- `pack.py`: trims the pictures, packs them into sheets and writes `meta.json`.

The angles in `bake.py` (`YAW`, `PIT`) and in `Bird.ts` must be the same.
