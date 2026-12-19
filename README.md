# Biosignal portfolio

An interactive X-ray body: pick a signal (PPG at the fingertip, then EMG, ECG, EEG/BCI) to see the hardware and signal processing behind it.

Static site, no build step. Served by GitHub Pages from the `main` branch.

## Run it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

(Opening `index.html` directly from disk won't load the 3D model, because browsers block `fetch` on `file://`.)

## Where things are

| Path | What |
|---|---|
| `js/site.js` | Site name, tagline and contact links. Change the name here. |
| `js/explorer.js` | The 3D body: shaders, camera, signal regions |
| `js/ppg-data.js` | PPG figures and the real waveform shown in the monitors |
| `projects/ppg/` | PPG case study page and its images |
| `about/` | About and contact |
| `assets/anatomy.bin.gz` | Body meshes: one gzip file, manifest included |
| `tools/` | Scripts that rebuild the mesh file and the waveform |

## Rebuilding the anatomy file

The meshes come from [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html), using the processed chunks from [human-atlas](https://github.com/ashemag/human-atlas/tree/master/public/models).

```bash
pip install numpy fast_simplification
python3 tools/extract_anatomy.py /path/to/human-atlas/public/models assets
```

## Credits

- Anatomy: BodyParts3D 4.0, © The Database Center for Life Science, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted: selected structures, simplified meshes, external genitalia removed, positions quantized.
- 3D: [three.js](https://threejs.org) r128, MIT license (`vendor/three/LICENSE`).
