# Peregrinatio in Terram Sanctorum

*Mirabilis Deus in sanctis suis* — An interactive medieval pilgrimage map and architectural showcase of major Christian shrines across Great Britain and Northern Ireland.

## Repository Structure

```text
.
├── index.html             # Application shell, semantic views & global HUD
├── LICENSE                # MIT License (Hilda Xiao)
├── README.md              # Project overview & deployment guide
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
        └── durham.js      # Full-viewport 1:1m Three.js Durham Cathedral, cloisters & Walk as Monk mode
```

All JavaScript modules attach cleanly to the `window.Peregrinatio` namespace and load with `defer`, requiring no build tools or bundlers and working both on **GitHub Pages** and via local preview.

## Deploying to GitHub Pages

1. Unzip this archive and upload all files and folders (`index.html`, `css/`, `js/`, `LICENSE`, `README.md`) to the root of your GitHub repository on the `main` branch.
2. Open **Settings → Pages** in your repository.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.

## Adding Future Shrines

- **To activate a planned development slot:** Open `js/data/shrines.js`, change `status: 'planned'` to `status: 'active'`, add an `icon` key, `history`, and `quote`.
- **To add a new 3D cathedral:** Create a new file under `js/scenes/<shrine>.js`, include it in `index.html`, set `has3D: true` in `js/data/shrines.js`, and add its route inside `handleRoute()` in `js/app.js`.

## Credits & License

Created and maintained by **Hilda Xiao**.  
Released under the [MIT License](./LICENSE).
