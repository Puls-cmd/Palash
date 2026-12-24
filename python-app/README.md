# Your Planty — Python Real-Time App

A Python (Flask) backend and real-time botanical research engine that serves the **Your Planty** 2D app with **zero browser CORS issues**, official **Google Search Grounding** (when a free Gemini `AIza...` key is provided), **flower alias/regional-name resolution** (50+ common, rare, and Indian flower names), **Pillow image compression & health analysis**, and live multi-source research (**Wikipedia, Wikidata, GBIF, iNaturalist, OpenAlex, Wikimedia Commons**).

## Run Locally (Windows)
Double-click **`run-python.bat`**, or run:
```bash
cd python-app
pip install -r requirements.txt
python app.py
```
Then open **`http://localhost:5000/`**.

## Deploy Online (Free)
This repo includes `render.yaml`, `Dockerfile`, and `Procfile` — connect **`Puls-cmd/Your-Planty`** to **Render.com** or **Railway.app** to launch your live Python server URL in 1 minute. Paste that URL into **Optional Proxy URL** or open the server URL directly!
