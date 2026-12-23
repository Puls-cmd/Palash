# Your Planty

A high-temperature solar-botanical 3D web application and native Android APK (`Your-Planty.apk`) for real plant photography, AI plant recognition, health diagnosis, care & safety guidance, and multilingual voice conversation.

## Features
- **Real Plant Photography + Interactive 3D Flower Stage** (`three-scene.js`, `app.js`): Displays real HD plant photographs from Wikipedia REST and iNaturalist APIs on the center pedestal, with a 1-tap toggle to an interactive **realistic 3D blooming flower** (multi-whorl velvet rose/blossom with curved cupped petals, veins, stamens, pollen anthers, sepals, side buds, serrated leaves, and warm golden pollen embers). Also includes Monstera, Aloe, Fern, and Bonsai 3D forms.
- **Dual Vision Engine** (`plant-engine.js`):
  - **xAI Grok Vision API** (`https://api.x.ai/v1/chat/completions`, configurable in Settings with your own `xai-...` key).
  - **On-device MobileNetV2 (`alpha: 0.5`, ~1.97M parameters)** via TensorFlow.js for live camera detection and local fallback, paired with Canvas chlorophyll health analysis.
  - **Global Lookup**: Combines Wikipedia, iNaturalist, and GBIF APIs with zero key required.
- **Multilingual Talking AI** (`i18n.js`, `voice-ai.js`): Supports 42 world languages with sentence-chunked Web Speech Synthesis and microphone input.
- **Solid High-Temperature UI** (`index.html`, `styles.css`): Fixed solid top bar with centered controls, full-height left and right sidebars, maximum-sized cards, Sora / Inter / IBM Plex Mono typography, and clean SVG icons.
- **Android APK & PWA** (`.github/workflows/build-apk.yml`, `manifest.json`, `sw.js`): Built automatically via Capacitor 6 + GitHub Actions and published to GitHub Releases.

## Download Android APK
Visit the **[Releases](../../releases/tag/v1.0-apk)** page to download **`Your-Planty.apk`**.

## Live Web App
[https://puls-cmd.github.io/Palash/](https://puls-cmd.github.io/Palash/)

## Running Locally on Windows
```powershell
powershell -ExecutionPolicy Bypass -File .\start-server.ps1
```
Then open `http://localhost:8080/`.
