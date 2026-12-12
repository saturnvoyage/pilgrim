# Peregrinatio in Terram Sanctorum

*Mirabilis Deus in sanctis suis* — An interactive medieval pilgrimage map and architectural showcase of major Christian shrines across Great Britain and Northern Ireland.

**Live Site:** `https://saturnvoyage.github.io/pilgrim/`

## Credits & License

Created and maintained by **Hilda Xiao**.  
Released under the [MIT License](./LICENSE).

---

## Overview

*Peregrinatio in Terram Sanctorum* presents historic Christian pilgrimage sites of the British Isles in the visual idiom of Insular illuminated manuscripts. The project pairs a navigable medieval map with individual shrine folios and interactive 3D architectural studies.

> “You are the light of the world. A city that is set on a hill cannot be hidden.” (Matthew 5:14)

## Features

- **Illuminated Map of Great Britain & Northern Ireland**
  - Custom vector cartography featuring coastlines, rivers, mountain ridges, medieval pilgrimage routes, and 10 historic cities.
  - Smooth damped pan and zoom (mouse drag with inertia, zoom-to-cursor wheel, pinch-to-zoom, keyboard navigation) plus a collapsible **Index (26)** directory.
  - **21 active shrines** (5 with full interactive 3D sanctuaries, 16 manuscript folios) and **5 planned development slots**.
- **Liturgical Day–Night Cycle & Horologium**
  - Four-state canonical cycle (**Lauds**, **Sext**, **Vespers**, **Compline**) synchronized with a top-right astronomical dial.
  - Nocturnal view transitions the entire interface and renders candlelit halos across shrines and 3D interiors.
- **Procedural Sacred Audio**
  - Synthesized Web Audio API Dorian-mode chant rotating across four medieval hymn settings, with bronze church bells tolling at `06:00`, `12:00`, `18:00`, and `24:00` when audio is enabled.
- **5 Interactive 3D Sanctuaries (1:1 m Proportional Massing, Zero Cones, Walk as Monk `M`)**
  - **Durham Cathedral (`#shrine/durham`):** 66 m two-stage central tower, 44 m twin western towers, Galilee Chapel undercroft, East Rose Window, South Cloister Garth, St Cuthbert & St Bede medallions.
  - **York Minster (`#shrine/york`):** 72 m central lantern tower, 60 m pinnacled western towers, procedural stained glass (*Great East Window*, *Heart of Yorkshire*, *Five Sisters*, *Rose Window*), Octagonal Chapter House, Quire Screen & Grand Organ, St William & St Paulinus medallions.
  - **King's College Chapel, Cambridge (`#shrine/kingscollege`):** 12-bay Perpendicular vessel, flared fan vaults, Tudor ogee-domed corner turrets, Flemish stained glass, Rubens's *Adoration of the Magi*, River Cam & The Backs, King Henry VI & St Nicholas medallions.
  - **Canterbury Cathedral (`#shrine/canterbury`):** 72 m Bell Harry Tower, twin western towers, double transepts, NW Martyrdom, elevated Trinity Chapel with St Thomas Becket's vigil candle, The Corona, Great Cloister & Christ Church Gate, St Augustine & St Thomas Becket medallions.
  - **Lindisfarne Priory (`#shrine/lindisfarne`):** Reddish-ochre Northumbrian ruins, iconic chevron-ringed Rainbow Arch, **Reconstruct Norman Priory** toggle, open *Lindisfarne Gospels* Scriptorium lectern, St Cuthbert's Isle & Beblowe Crag, St Aidan & St Eadfrith medallions.

## Shrine Roster

| Status | Count | Sites |
| :--- | :---: | :--- |
| **Interactive 3D + Folio** | 5 | Durham Cathedral, York Minster, King's College Chapel (Cambridge), Canterbury Cathedral, Holy Island of Lindisfarne |
| **Active Map + Folio** | 16 | Iona Abbey, Whithorn Priory, St Andrews Cathedral, Hexham Abbey, Beverley Minster, Down Cathedral, St Winefride's Well, Walsingham (Anglican), Slipper Chapel (Catholic), Ely Cathedral, St Davids Cathedral, St Albans Cathedral, Westminster Abbey, Winchester Cathedral, Glastonbury Abbey, Aylesford Priory |
| **Development Slots** | 5 | Glasgow Cathedral, Bardsey Island (Ynys Enlli), Bury St Edmunds Abbey, Worcester Cathedral, Chichester Cathedral |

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
