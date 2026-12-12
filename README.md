# Peregrinatio in Terram Sanctorum

*Mirabilis Deus in sanctis suis* — An interactive medieval pilgrimage map and 3D architectural showcase of Christian shrines across Great Britain and Northern Ireland.

**Live Site:** `https://saturnvoyage.github.io/pilgrim/`

## Credits & License

Created and maintained by **Hilda Xiao**. Released under the [MIT License](./LICENSE). Last Updated: 12 Dec 2026

## Highlights

- **Illuminated Map:** Custom Insular-style vector map with damped pan/zoom, **39 interactive 3D sanctuaries** highlighted in gold, and an **Index (40)** directory.
- **Interactive 3D Sanctuaries:** 1:1 m proportional WebGL models with procedural PBR stonework, atmospheric sky dome, non-destructive **Ghost Walls**, **Roof Cutaway / Reconstruct** toggles, patron-saint medallions, and **Walk as Monk (`M`)**.
- **Liturgical Time & Chant:** 4-state canonical day–night cycle (**Lauds**, **Sext**, **Vespers**, **Compline**) paired with 8 modal sacred chants and canonical bells in the **Office** dock.

## Run Locally

```bash
git clone https://github.com/saturnvoyage/pilgrim.git
cd pilgrim
python3 -m http.server 8000
```

Open `http://localhost:8000`. Built with vanilla HTML/CSS/JS and Three.js `r128` (no build step required).

