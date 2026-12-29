# Vendored libraries (loaded lazily, only when needed)

- `heic2any.min.js` — heic2any 0.0.4, MIT license.
  https://github.com/alexcorvi/heic2any
  Bundles libheif (LGPL-3.0). Loaded only when a HEIC/HEIF photo is
  picked and the browser cannot decode it natively.
- `pico.js` — pico.js face detection, MIT license.
  https://github.com/nenadmarkus/picojs (one-line browser tweak: removed the CommonJS export)
- `facefinder` — pico face-detection cascade.
  https://github.com/nenadmarkus/pico

All conversion and detection run in the browser. No photo data is
sent anywhere.
