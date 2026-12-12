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
  - Smooth damped pan and zoom (mouse drag with inertia, zoom-to-cursor wheel, pinch-to-zoom, keyboard navigation).
  - **20 active shrines** with individual patron-saint medallions and **5 planned development slots** reserved for future expansion.
- **Liturgical Day–Night Cycle & Horologium**
  - Four-state canonical cycle (**Lauds**, **Sext**, **Vespers**, **Compline**) synchronized with a top-right astronomical dial.
  - Nocturnal view transitions the entire interface and renders candlelit halos across shrines and interiors.
- **Procedural Sacred Audio**
  - Synthesized Web Audio API Dorian-mode chant rotating across four medieval hymn settings, with bronze church bells tolling at `06:00`, `12:00`, `18:00`, and `24:00` when audio is enabled.
- **Interactive 3D Durham Cathedral (`#shrine/durham`)**
  - Full-viewport Three.js architectural model built to proportional 1:1 m massing (143 m overall length, 66 m two-stage central tower, 44 m twin western towers, extruded gable roofs, Galilee Chapel undercroft, East Rose Window, and South Cloister Garth).
  - Unrestricted 360° orbit, pan, and zoom alongside a walkable **Monk Mode (`M`)** with camera-relative movement.
  - Vertically stacked illuminated medallions for **St Cuthbert** and **St Bede** with historical biographies and quotations.

## Shrine Roster

| Status | Count | Sites |
| :--- | :---: | :--- |
| **Interactive 3D + Folio** | 1 | Durham Cathedral (St Cuthbert & St Bede) |
| **Active Map + Folio** | 19 | Iona Abbey, Whithorn Priory, St Andrews Cathedral, Lindisfarne, Hexham Abbey, York Minster, Beverley Minster, Down Cathedral, St Winefride's Well, Walsingham (Anglican), Slipper Chapel (Catholic), Ely Cathedral, St Davids Cathedral, St Albans Cathedral, Westminster Abbey, Winchester Cathedral, Glastonbury Abbey, Aylesford Priory, Canterbury Cathedral |
| **Development Slots** | 5 | Glasgow Cathedral, Bardsey Island (Ynys Enlli), Bury St Edmunds Abbey, Worcester Cathedral, Chichester Cathedral |

## Repository Structure

All JavaScript modules attach to the `window.Peregrinatio` namespace and load with `defer`, requiring no build tools or bundlers for either GitHub Pages or local preview.

```text
.
├── index.html             # Application shell, semantic views & global HUD
├── LICENSE                # MIT License (Hilda Xiao)
├── README.md              # Project overview, shrine roster & deployment guide
├── css/
│   └── style.css          # Lindisfarne Gospels palette, 4-state liturgical theming & responsive layout
└── js/
    ├── app.js             # Hash router, 4-state Horologium clock, dock controls & folio renderer
    ├── data/
    │   └── shrines.js     # 20 active shrines, 5 development slots, patron saint icons & Durham saints
    ├── modules/
    │   ├── audio.js       # Web Audio Dorian sacred chant (4 rotating hymns) & canonical church bells
    │   └── map.js         # Illuminated SVG cartography & damped pan/zoom engine
    └── scenes/
        └── durham.js      # Full-viewport 1:1 m Three.js Durham Cathedral, cloisters & Walk as Monk mode
```

## Running Locally & Deploying

No build tools or package installation are required.

### Local Preview

```bash
git clone [https://github.com/saturnvoyage/pilgrim.git](https://github.com/saturnvoyage/pilgrim.git)
cd pilgrim
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

### GitHub Pages Deployment

1. Upload or push the repository files and folders (`index.html`, `css/`, `js/`, `LICENSE`, `README.md`) to the root of the `main` branch.
2. In your repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.

## Adding Future Shrines

- **Activate a planned development slot:** Open `js/data/shrines.js`, change `status: 'planned'` to `status: 'active'`, and add `icon`, `history`, and `quote` fields.
- **Add a new 3D cathedral:** Create `js/scenes/<shrine>.js`, load it with `defer` in `index.html`, set `has3D: true` on its entry in `js/data/shrines.js`, and add its route inside `handleRoute()` in `js/app.js`.

## External Dependencies

- [Three.js (r128)](https://threejs.org/) — 3D WebGL rendering for cathedral scenes (loaded via CDN).
- [Google Fonts](https://fonts.google.com/) — `Uncial Antiqua`, `Cinzel Decorative`, `Cinzel`, and `EB Garamond`.
