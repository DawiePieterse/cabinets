# Cabinets – cabinet cut lists & quotes

A single-page PWA for South African cabinet makers and kitchen installers. Enter kitchen, BIC, vanity or shelving units and it works out:

- **Cutting list** – every part, merged across units, with edging per edge (L1/L2/W1/W2). CSV export for the board supplier.
- **Board layout** – guillotine (panel-saw) nesting per board type, with kerf, edge trim, grain lock and offcut %.
- **Hardware & edging** – hinges (2/3/4 by door height), runners by length, handles, legs, shelf pins, hangers, rails, confirmats; edging metres per colour with waste allowance.
- **Quote** – your cost breakdown and markup, client quote with optional VAT (15%), deposit, terms and banking details. PDF download, copy as text, WhatsApp link.
- **Projects** – multiple projects, copy, undo, 12 ready-made sets (kitchens, BICs, vanities, scullery, laundry, bookcase).
- **Room plan wizard** – New project starts with the room: pick one of five shapes (rectangle, L-shaped, angled corner, alcove, chimney breast), type each wall in mm, drag windows and doors along the walls, then choose the cabinet walls.
- **Room** – straight or L-shape (return wall on the left), back and return wall sizes, windows and doors on the back wall, appliance spaces (stove, fridge, dishwasher, washer) with fit warnings.
- **Power & plumbing** – plug points, water points and waste pipes on the walls, drawn in every view, with clash warnings and back-panel cut-outs per cabinet.
- **Corner units** – blind corner base and blind corner wall units with a blind panel.
- **Drawings** – front (both walls unfolded), 3D and plan views, see-through construction view, and the drawing on the PDF quote.

Data stays in the browser (localStorage). Setup → Backup to move it between devices.

## Files

| File | |
|---|---|
| `index.html` | The whole app (HTML, CSS, JS) |
| `manifest.json`, `sw.js` | PWA install + offline shell |
| `icon.svg`, `icon-192.png`, `icon-512.png` | Icons |

The PDF is made with jsPDF 2.5.1 + jspdf-autotable 3.8.2, loaded from cdnjs on first use (then cached by the service worker).

## Deploy

Static hosting only – copy the files to any HTTPS folder (e.g. Afrihost `public_html/cabinets/`). The service worker needs HTTPS.

## Construction rules (v1)

- Carcass: 2 sides full height, bottom and top between sides. Base, drawer and vanity units get two 100 mm top rails; others a full top.
- Backs: 3 mm hardboard, nailed on, carcass size less 4 mm.
- Shelves: carcass inner width less 2 mm, depth less 20 mm. Units over 1 000 mm wide (tall, BIC, open) get a centre divider.
- Fronts: full overlay, 3 mm gaps. With drawers and doors, drawers are 170 mm high on top.
- Drawer boxes: 16 mm board, width = inner width less 26 mm (ball-bearing runners), runner length from depth (250–550 mm).
- All prices in Setup are examples – set your own.
