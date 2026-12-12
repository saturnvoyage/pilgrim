# Peregrinatio in Terram Sanctorum

*Mirabilis Deus in sanctis suis* — An interactive medieval pilgrimage map and architectural showcase of major Christian shrines across Great Britain and Northern Ireland.

**Live Site:** `https://saturnvoyage.github.io/pilgrim/`

## Credits & License

Created and maintained by **Hilda Xiao**.  
Released under the [MIT License](./LICENSE).

---

## Overview

*Peregrinatio in Terram Sanctorum* presents historic Christian pilgrimage sites of the British Isles in the visual idiom of Insular illuminated manuscripts. The project pairs a navigable medieval map with individual shrine folios and 25 interactive 3D architectural studies.

> “You are the light of the world. A city that is set on a hill cannot be hidden.” (Matthew 5:14)

## Features

- **Illuminated Map of Great Britain & Northern Ireland**
  - Custom vector cartography featuring coastlines, rivers, mountain ridges, medieval pilgrimage routes, and 10 historic cities.
  - Smooth damped pan and zoom (mouse drag with inertia, zoom-to-cursor wheel, pinch-to-zoom, keyboard navigation) plus a collapsible **Index (34)** directory.
  - **25 interactive 3D sanctuaries** highlighted in burnished gold and **9 shrines in development** (all with historical folios).
- **Liturgical Day–Night Cycle & Horologium**
  - Four-state canonical cycle (**Lauds**, **Sext**, **Vespers**, **Compline**) synchronized with a top-right astronomical dial.
  - Nocturnal view transitions the entire interface and renders candlelit halos across shrines and 3D interiors.
- **Procedural Sacred Audio**
  - Synthesized Web Audio API medieval schola rotating across **8 liturgical chants** in authentic church modes (Dorian, Phrygian, Lydian, Hypolydian, Hypomixolydian) with neume phrasing, melismatic slurs, and bronze church bells tolling at `06:00`, `12:00`, `18:00`, and `24:00` when audio is enabled.
- **25 Interactive 3D Sanctuaries (1:1 m Proportional Massing, Zero Cones, Non-Destructive Ghost Walls & Walk as Monk `M`)**
  - **Scotland (3):** St Andrews Cathedral (cliffside ruins + St Rule's Tower + reconstruction toggle), St Giles' Cathedral Edinburgh (1495 Crown Steeple & Thistle Chapel), Glasgow Cathedral (68.5 m spire & St Mungo's Crypt).
  - **Northern England (5):** Holy Island of Lindisfarne (Rainbow Arch + reconstruction toggle), Hexham Abbey (AD 674 Anglo-Saxon Crypt & Night Stair), Newcastle Cathedral (1448 Lantern Crown Spire), Durham Cathedral (66 m tower, Galilee & Cloisters), York Minster (72 m lantern tower & stained glass).
  - **East & Midlands (6):** Lincoln Cathedral (83 m tower, Angel Choir & Decagonal Chapter House), Shrine of Our Lady of Walsingham (Holy House & 1061 Priory Arch), Peterborough Cathedral (triple-arched West Front & painted wooden ceiling), Ely Cathedral (spired West Tower & rotated Octagon Lantern), King's College Chapel Cambridge (fan vaults & Rubens altar), Worcester Cathedral (Severn bank, King John's Tomb & circular Chapter House).
  - **Wales & South-West (4):** St Davids Cathedral (purple sandstone in Glyn Rhosyn & Bishop's Palace), Gloucester Cathedral (68.5 m filigree tower, fan-vaulted Cloister & Crécy Window), Wells Cathedral (45 m sculpted West Front & Scissor Arches), Glastonbury Abbey (1184 Lady Chapel, Abbot's Kitchen & reconstruction toggle).
  - **South & South-East (7):** Christ Church Cathedral Oxford (44 m broach spire & Tom Quad/Tom Tower), St Albans Cathedral (44 m Roman-brick tower & England's longest nave), Westminster Abbey (Hawksmoor towers, Cosmati Pavement & Henry VII Chapel), Salisbury Cathedral (123 m spire — Britain's tallest — & 1215 Magna Carta), Winchester Cathedral (170 m nave, Mortuary Chests & St Swithun's Shrine), Chichester Cathedral (82 m spire & freestanding Bell Tower), Canterbury Cathedral (Bell Harry Tower & Becket's vigil candle).

## Shrine Roster

| Status | Count | Sites |
| :--- | :---: | :--- |
| **Interactive 3D Sanctuary** | 25 | St Andrews Cathedral, St Giles' Cathedral (Edinburgh), Glasgow Cathedral, Holy Island of Lindisfarne, Hexham Abbey, Newcastle Cathedral, Durham Cathedral, York Minster, Lincoln Cathedral, Shrine of Our Lady of Walsingham, Peterborough Cathedral, Ely Cathedral, King's College Chapel (Cambridge), Worcester Cathedral, St Davids Cathedral, Gloucester Cathedral, Christ Church Cathedral (Oxford), St Albans Cathedral, Westminster Abbey, Wells Cathedral, Glastonbury Abbey, Salisbury Cathedral, Winchester Cathedral, Chichester Cathedral, Canterbury Cathedral |
| **In Development (Map + Folio)** | 9 | Iona Abbey, Whithorn Priory, Down Cathedral, Beverley Minster, St Winefride's Well, Slipper Chapel (Catholic), Aylesford Priory, Bardsey Island (Ynys Enlli), Bury St Edmunds Abbey |

## Repository Structure

All JavaScript modules attach to the `window.Peregrinatio` namespace and load with `defer`, requiring no build tools or bundlers for either GitHub Pages or local preview.

```text
.
├── index.html               # Application shell, Index (34) drawer & script imports
├── LICENSE                  # MIT License (Hilda Xiao)
├── README.md                # Project overview, shrine roster & deployment guide
├── css/
│   └── style.css            # Lindisfarne Gospels palette, 4-state liturgical theming & layout
└── js/
    ├── app.js               # Hash router (auto-dispatches P.SCENES), Horologium & folio renderer
    ├── data/
    │   └── shrines.js       # 25 3D sanctuaries, 9 shrines in development & patron saint icons
    ├── modules/
    │   ├── audio.js         # Web Audio medieval schola (8 modal chants) & church bells
    │   ├── map.js           # Illuminated SVG cartography & damped pan/zoom engine
    │   └── scene-host.js    # Shared full-viewport 3D host (Monk Mode, saints, ghost walls, roofs)
    └── scenes/              # 25 modular 1:1 m 3D sanctuaries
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
