# Peregrinatio in Terram Sanctorum

*Mirabilis Deus in sanctis suis* — An interactive medieval pilgrimage map and architectural showcase of major Christian shrines across Great Britain and Northern Ireland.

**Live Site:** `https://saturnvoyage.github.io/pilgrim/`

## Credits & License

Created and maintained by **Hilda Xiao**.  
Released under the [MIT License](./LICENSE).
Last updated: 12 Dec 2026

---

## Overview

*Peregrinatio in Terram Sanctorum* presents historic Christian pilgrimage sites of the British Isles in the visual idiom of Insular illuminated manuscripts. The project pairs a navigable medieval map with individual shrine folios and interactive 3D architectural studies.

> “You are the light of the world. A city that is set on a hill cannot be hidden.” (Matthew 5:14)

## Features

- **Illuminated Map of Great Britain & Northern Ireland**
  - Custom vector cartography featuring coastlines, rivers, mountain ridges, medieval pilgrimage routes, and 10 historic cities.
  - Smooth damped pan and zoom (mouse drag with inertia, zoom-to-cursor wheel, pinch-to-zoom, keyboard navigation) plus a collapsible 

## Shrine Roster

| Status | Count | Sites |
| :--- | :---: | :--- |
| **Interactive 3D Sanctuary** | 5 | Durham Cathedral, York Minster, King's College Chapel (Cambridge), Canterbury Cathedral, Holy Island of Lindisfarne |
| **In Development (Map + Folio)** | 21 | Iona Abbey, Whithorn Priory, St Andrews Cathedral, Hexham Abbey, Beverley Minster, Down Cathedral, St Winefride's Well, Walsingham (Anglican), Slipper Chapel (Catholic), Ely Cathedral, St Davids Cathedral, St Albans Cathedral, Westminster Abbey, Winchester Cathedral, Glastonbury Abbey, Aylesford Priory, Glasgow Cathedral, Bardsey Island (Ynys Enlli), Bury St Edmunds Abbey, Worcester Cathedral, Chichester Cathedral |

## Repository Structure

All JavaScript modules attach to the `window.Peregrinatio` namespace and load with `defer`, requiring no build tools or bundlers for either GitHub Pages or local preview.

```text
.
├── index.html              # Application shell, Index (26) drawer & script imports
├── LICENSE                 # MIT License (Hilda Xiao)
├── README.md               # Project overview, shrine roster & deployment guide
├── css/
│   └── style.css           # Lindisfarne Gospels palette, 4-state liturgical theming & layout
└── js/
    ├── app.js              # Hash router (auto-dispatches P.SCENES), Horologium & folio renderer
    ├── data/
    │   └── shrines.js      # 21 active shrines, 5 development slots & patron saint icons
    ├── modules/
    │   ├── audio.js        # Web Audio Dorian sacred chant (4 rotating hymns) & church bells
    │   ├── map.js          # Illuminated SVG cartography & damped pan/zoom engine
    │   └── scene-host.js   # Shared full-viewport 3D host (Monk Mode, saints, sky, textures, roofs)
    └── scenes/
        ├── durham.js       # Durham Cathedral (custom 1:1 m scene)
        ├── york.js         # York Minster
        ├── kingscollege.js # King's College Chapel, Cambridge
        ├── canterbury.js   # Canterbury Cathedral
        └── lindisfarne.js  # Lindisfarne Priory (Holy Island)
```

## Running Locally & Deploying

```bash
git clone https://github.com/saturnvoyage/pilgrim.git
cd pilgrim
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser. On GitHub, push changes to `main` and GitHub Pages (`Settings → Pages`, `main` / `/ (root)`) will rebuild automatically within 1–2 minutes.

## External Dependencies

- [Three.js (r128)](https://threejs.org/) — 3D WebGL rendering for cathedral scenes (loaded via CDN).
- [Google Fonts](https://fonts.google.com/) — `Uncial Antiqua`, `Cinzel Decorative`, `Cinzel`, and `EB Garamond`.
