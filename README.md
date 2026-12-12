# Peregrinatio in Terram Sanctorum

*Mirabilis Deus in sanctis suis* — An interactive medieval pilgrimage map and architectural showcase of major Christian shrines across Great Britain and Northern Ireland.

**Live Site:** `https://saturnvoyage.github.io/pilgrim/`

## Credits & License

Created and maintained by **Hilda Xiao**.  
Released under the [MIT License](./LICENSE).

---

## Overview

*Peregrinatio in Terram Sanctorum* presents historic Christian pilgrimage sites of the British Isles in the visual idiom of Insular illuminated manuscripts. The project pairs a navigable medieval map with individual shrine folios and interactive 3D architectural studies.
* 'You are the light of the world. A city that is set on a hill cannot be hidden.' (Matthew 5:14)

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

## Running Locally & Deploying

No build tools or package installation are required.

### Local Preview
```bash
git clone [https://github.com/](https://github.com/)<your-username>/<your-repo-name>.git
cd <your-repo-name>
python3 -m http.server 8000
```
Open `http://localhost:8000` in your browser.

### GitHub Pages Deployment
1. Push `index.html` (and any split assets) to the `main` branch.
2. In your repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.

## Planned Modular Architecture

The current prototype ships as a single self-contained `index.html` organized into six internal namespaces (`DATA`, `THEME`, `AUDIO`, `MAP`, `SCENE`, `APP`). Before adding additional 3D shrines, the recommended repository layout is:

```text
.
├── index.html
├── LICENSE
├── README.md
├── css/
│   └── style.css
└── js/
    ├── app.js
    ├── data/
    │   └── shrines.js
    ├── modules/
    │   ├── audio.js
    │   ├── folio.js
    │   ├── map.js
    │   └── theme.js
    └── scenes/
        └── durham.js
```

## External Dependencies

- [Three.js (r128)](https://threejs.org/) — 3D WebGL rendering for cathedral scenes (loaded via CDN).
- [Google Fonts](https://fonts.google.com/) — `Uncial Antiqua`, `Cinzel Decorative`, `Cinzel`, and `EB Garamond`.

