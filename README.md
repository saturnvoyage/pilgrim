# Peregrinatio in Terram Sanctorum

*Mirabilis Deus in sanctis suis* — An interactive medieval pilgrimage map and 3D architectural showcase of **40** historic Christian shrines across Great Britain and Northern Ireland.

**Live Site:** `https://saturnvoyage.github.io/pilgrim/`

## Credits & License

Created and maintained by **Hilda Xiao** with the help of *Google Gemini*. 

Released under the [MIT License](./LICENSE). 

Last Updated: 12 Dec 2026

## Highlights

- **Illuminated Map, Pilgrimage Ways & Passport:** Custom Insular-style vector map with **40/40 interactive 3D sanctuaries**, 4 traceable **Pilgrimage Ways** with next-stop navigation, searchable/filterable **Index (40)**, and a persistent **Pilgrim's Passport** (`localStorage`) stamping each visited shrine.
- **Unified Lazy-Loaded 3D Engine:** Single shared WebGL context with GPU disposal and on-demand scene loading, 1:1 m procedural PBR masonry/normals, semi-realistic surroundings, toggleable **3D Hotspots**, **Ghost Walls**, **Roof Cutaway / Reconstruct**, and grounded **Walk as Monk (`M`)** with collision & elevation.
- **Liturgical Time, 4 Seasons & Ambient Soundscape:** 4-state canonical day–night cycle (**Lauds**, **Sext**, **Vespers**, **Compline**), **4-Season Time-Lapse**, 8 modal sacred chants, canonical bells, archetype-aware ambience (coastal surf, meadow wind), and stone footsteps.

## Run Locally

```bash
git clone https://github.com/saturnvoyage/pilgrim.git
cd pilgrim
python3 -m http.server 8000
```

Open `http://localhost:8000`. Built with vanilla HTML/CSS/JS and Three.js `r128` (no build step required).


