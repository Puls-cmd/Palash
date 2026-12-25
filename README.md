# Your Planty

> **Android APK Download:** **[`Your-Planty.apk` (direct file in repo)](./Your-Planty.apk)** | **[GitHub Releases](../../releases/tag/v1.0-apk)** | **[Live Web App](https://puls-cmd.github.io/Your-Planty/)** | **[Pitch Presentation](https://puls-cmd.github.io/Your-Planty/presentation.html)**

A fast, lightweight **2D** plant identification, real-photography, health diagnosis, care & safety guide, and multilingual talking AI web app, Python server (`python-app/`), and Android APK (`Your-Planty.apk`) — optimized for low-budget phones.

## Screenshots

### Home Overview & Real Plant Photography
![Your Planty Home Overview](./screenshots/home-overview.png)

### Fixed Solid Top Navigation Bar
![Your Planty Top Navigation Bar](./screenshots/top-navigation-bar.png)

| Plant Scanner & Instant Specimens | Google Lens (No API Key Needed) |
| :---: | :---: |
| ![Plant Scanner Sidebar](./screenshots/plant-scanner-sidebar.png) | ![Google Lens Modal](./screenshots/google-lens-modal.png) |

## Key Features
- **Real-Time Internet Research Engine** (`plant-engine.js`, `app.js`): Runs live multi-source web research for every plant across **Wikipedia**, **GBIF** (full taxonomy, global record count, country distribution), **iNaturalist** (live sighting counts, conservation status, recent wild sightings), **OpenAlex** (peer-reviewed research papers & DOIs), and **Wikimedia Commons**. Grounds **Talking AI** chat answers in live web snippets with clickable sources.
- **Always-Online Android APK**: Built via Capacitor 6 connected directly to `https://puls-cmd.github.io/Your-Planty/` so future web updates go live in the app instantly without reinstalling, while retaining native Android camera, microphone, Text-to-Speech, photo sharing (zero-key Google Lens), and `CapacitorHttp` CORS bypass.
- **Pure Lightweight 2D UI** (`index.html`, `styles.css`): Zero 3D/WebGL overhead, zero heavy blur effects, instant startup on budget Android phones, solid fixed top bar, high-temperature amber/obsidian theme, and Sora / Inter / IBM Plex Mono typography.
- **Auto-Compressed Photo Vision AI** (`plant-engine.js`, `app.js`): Automatically resizes photos to `800px` JPEG (~60–140 KB) before AI analysis, strips reasoning `<think>` tags, extracts JSON robustly, and rescues plain-text replies. Auto-detects:
  - **OpenRouter Free Vision** (`sk-or-...` → `openrouter/free`, `nvidia/nemotron-3.5-super-vl:free`, `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free`)
  - **Google Gemini Flash Free** (`AQ...` or `AIza...` → `gemini-2.5-flash` / `2.0-flash` / `1.5-flash`) with official **Google Search Grounding**
  - **xAI Grok Vision** (`xai-...` → `grok-4.7` / `grok-2-vision-latest`)
- **7-Tier Real Plant Photography**: Fetches real photos for common, rare, and regional plants from Wikipedia REST, Wikipedia Fuzzy Search, iNaturalist `Plantae` Taxa, iNaturalist wild observations, GBIF occurrence images, and Wikimedia Commons bitmaps with full `onerror` cascading.
- **42-Language Talking AI** (`i18n.js`, `voice-ai.js`): Native Android Text-to-Speech & Speech Recognition inside `Your-Planty.apk`, plus chunked Web Speech APIs in browsers.

## Python Backend App (`python-app/`)
Double-click **`python-app/run-python.bat`** (or `pip install -r python-app/requirements.txt && python python-app/app.py`) to run the zero-CORS Python Flask server at `http://localhost:5000/` with Pillow image compression, 50+ flower/regional aliases, official Google Search Grounding (with a free Gemini `AIza...` key), and live research endpoints (`/api/research`, `/api/identify`, `/api/ask`, `/api/image-proxy`). Includes `Dockerfile`, `render.yaml`, and `Procfile` for free cloud hosting.

## Download Android APK
**[Releases → `Your-Planty.apk`](../../releases/tag/v1.0-apk)**

## Live Web App
**[https://puls-cmd.github.io/Your-Planty/](https://puls-cmd.github.io/Your-Planty/)**
