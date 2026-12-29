# Apollo Campus Explorer 2.0

An immersive, interactive campus model for Apollo Institute of Medical Sciences & Research, Chittoor.
Static HTML, CSS, JavaScript and 13 local WebP concept illustrations. The project uses a lightweight
Canvas-based 3D projection rather than WebGL, so it does not require hardware acceleration.

## Update the existing GitHub Pages website
1. Extract this archive.
2. Open https://github.com/mallelasaisrikar/apollo-campus-map and select the branch used for GitHub Pages.
3. Upload the extracted files to the repository root, replacing the old index.html and app.js.
   Retain the assets directory (upload all 13 images *inside* that directory).
4. Commit the changes. Under Settings > Pages, confirm Deploy from a branch, main, /(root),
   or the branch/folder you already use. Wait for deployment to complete.
5. Open https://mallelasaisrikar.github.io/apollo-campus-map/ and refresh.

Expected structure:
```
index.html
app.js
immersive.js
immersive.css
assets/
  admin-render.webp
  boys-render.webp
  college-render.webp
  faculty-render.webp
  gate-render.webp
  girls-render.webp
  hospital-render.webp
  library-render.webp
  mess-render.webp
  nurses-render.webp
  parking-render.webp
  residents-render.webp
  staff-render.webp
.nojekyll
README.md
```

## Controls
- Explore 3D: drag to rotate or tilt, scroll to zoom, Shift-drag to pan.
- Top: overhead map, drag to pan.
- Walk: use WASD, arrow keys or on-screen controls, drag to turn.
- Search by place or department; select a result to focus the camera.
- Gate shortcut, guided tour, compass, full screen, labels, and optional image pins.
- Directions: select a start and destination, then use simulated route display and optional voice playback.
- Theme: light or dark; remembers your preference on this device.
- GPS: browser location permission is necessary; the reported coordinates are not placed on the schematic map.

## Accuracy and scope
The layout is illustrative, not a survey or georeferenced digital twin. Concept images are AI-generated,
not photographs. Roads and directions are simulated. Hospital is listed off-campus. The guide uses
the local directory and keyword matching, not a live AI service. No backend, build command, API key,
or ChatGPT login is required. Fullscreen, speech synthesis and geolocation depend on browser support.
