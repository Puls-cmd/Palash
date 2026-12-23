# FLORA.AI 3D

A high-temperature solar-botanical 3D web application and installable Progressive Web App (PWA) for plant recognition, health diagnosis, care guidance, real plant photography, and multilingual voice conversation.

## Features
- **Interactive 3D Botanical Scene** (`three-scene.js`): Three.js sanctuary with 5 procedural plant archetypes (`tropical`, `succulent`, `fern`, `orchid`, `bonsai`), OrbitControls, warm amber lighting, and real-time sunlight/hydration/humidity controls.
- **Real Plant Photography**: Fetches real plant photos dynamically from Wikipedia REST and iNaturalist APIs for demo specimens, searched plants, and neural matches.
- **Dual Vision Engine** (`plant-engine.js`):
  - **xAI Grok Vision API** (`https://api.x.ai/v1/chat/completions`, configurable in Settings via your own `xai-...` key).
  - **On-device MobileNetV2 (`alpha: 0.5`, ~1.97M parameters)** via TensorFlow.js for live camera detection and offline fallback, paired with Canvas chlorophyll health analysis.
  - **Global Lookup**: Combines Wikipedia, iNaturalist, and GBIF APIs with zero key required.
- **Multilingual Talking AI** (`i18n.js`, `voice-ai.js`): Supports 40+ world languages with sentence-chunked Web Speech Synthesis and microphone input.
- **Solid High-Temperature UI** (`index.html`, `styles.css`): Fixed solid top bar with centered controls, full-height left and right sidebars, maximum-sized cards, Sora / Inter / IBM Plex Mono typography, and clean SVG icons.
- **PWA Support** (`manifest.json`, `sw.js`): Installable on mobile and desktop over HTTPS.

## Running Locally on Windows
```powershell
powershell -ExecutionPolicy Bypass -File .\start-server.ps1
```
Then open `http://localhost:8080/`.
