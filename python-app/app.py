"""
Your Planty — Python Real-Time Plant & Flower Research Server
=============================================================
A fast, lightweight Flask backend + 2D web app that:
  1. Serves the Your Planty 2D frontend (same folder or ../ web assets).
  2. Fixes flower/plant search across English, scientific, typoed, and regional names
     using a curated alias resolver + Wikipedia Opensearch + Wikidata multilingual search
     + iNaturalist Plantae + GBIF Plantae + Wikimedia Commons + OpenAlex papers.
  3. Identifies plant & flower photos server-side (ZERO browser CORS limits!) using:
     - Google Gemini Flash with real-time Google Search Grounding (AQ... / AIza...)
     - OpenRouter Free Vision Router (sk-or-...)
     - xAI Grok Vision (xai-...)
     - Official Google Custom Search JSON API (optional GOOGLE_CSE_API_KEY + GOOGLE_CSE_CX)
     - Local Pillow pixel chlorophyll/petal health analysis (zero-key fallback)
  4. Grounds Talking AI chat replies in live internet & Google Search snippets.
  5. Proxies botanical images safely via /api/image-proxy to prevent broken photos.

Run locally:
    pip install -r requirements.txt
    python app.py
"""

from __future__ import annotations

import base64
import io
import json
import os
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import quote, urlparse

import requests
from flask import Flask, Response, jsonify, request, send_from_directory
from flask_cors import CORS
from PIL import Image

# Optional .env support
try:
    from dotenv import load_dotenv

    load_dotenv()
except ImportError:
    pass

BASE_DIR = Path(__file__).resolve().parent
WEB_DIR = BASE_DIR.parent if (BASE_DIR.parent / "index.html").exists() else BASE_DIR

app = Flask(__name__, static_folder=None)
CORS(app)

HTTP_TIMEOUT = 8
USER_AGENT = "YourPlantyPython/2.0 (Botanical Research App; +https://github.com/Puls-cmd/Your-Planty)"
ALLOWED_IMAGE_HOSTS = {
    "upload.wikimedia.org",
    "commons.wikimedia.org",
    "inaturalist-open-data.s3.amazonaws.com",
    "static.inaturalist.org",
    "images.gbif.org",
    "api.gbif.org",
}

# Common, rare, and regional flower/plant alias map (solves vernacular & disambiguation failures!)
FLOWER_ALIASES: dict[str, str] = {
    "rose": "Rosa",
    "red rose": "Rosa chinensis",
    "china rose": "Hibiscus rosa-sinensis",
    "desert rose": "Adenium obesum",
    "moss rose": "Portulaca grandiflora",
    "hibiscus": "Hibiscus rosa-sinensis",
    "gudhal": "Hibiscus rosa-sinensis",
    "jaswand": "Hibiscus rosa-sinensis",
    "lotus": "Nelumbo nucifera",
    "sacred lotus": "Nelumbo nucifera",
    "kamal": "Nelumbo nucifera",
    "blue lotus": "Nymphaea caerulea",
    "water lily": "Nymphaea",
    "jasmine": "Jasminum sambac",
    "mogra": "Jasminum sambac",
    "chameli": "Jasminum grandiflorum",
    "marigold": "Tagetes erecta",
    "genda": "Tagetes erecta",
    "champa": "Plumeria",
    "frangipani": "Plumeria",
    "parijat": "Nyctanthes arbor-tristis",
    "night jasmine": "Nyctanthes arbor-tristis",
    "harsingar": "Nyctanthes arbor-tristis",
    "raat ki rani": "Cestrum nocturnum",
    "aparajita": "Clitoria ternatea",
    "butterfly pea": "Clitoria ternatea",
    "brahma kamal": "Saussurea obvallata",
    "kadupul": "Epiphyllum oxypetalum",
    "queen of the night": "Epiphyllum oxypetalum",
    "sadabahar": "Catharanthus roseus",
    "periwinkle": "Catharanthus roseus",
    "kaner": "Nerium oleander",
    "oleander": "Nerium oleander",
    "nilakurinji": "Strobilanthes kunthiana",
    "tulsi": "Ocimum tenuiflorum",
    "holy basil": "Ocimum tenuiflorum",
    "neem": "Azadirachta indica",
    "sunflower": "Helianthus annuus",
    "surajmukhi": "Helianthus annuus",
    "tulip": "Tulipa",
    "orchid": "Orchidaceae",
    "lily": "Lilium",
    "peace lily": "Spathiphyllum wallisii",
    "lavender": "Lavandula",
    "daffodil": "Narcissus",
    "daisy": "Bellis perennis",
    "dahlia": "Dahlia",
    "chrysanthemum": "Chrysanthemum",
    "bougainvillea": "Bougainvillea",
    "hydrangea": "Hydrangea",
    "peony": "Paeonia",
    "poppy": "Papaver",
    "petunia": "Petunia",
    "zinnia": "Zinnia",
    "corpse flower": "Amorphophallus titanum",
    "titan arum": "Amorphophallus titanum",
    "rafflesia": "Rafflesia arnoldii",
    "ghost orchid": "Dendrophylax lindenii",
    "middlemist's red": "Camellia japonica",
    "middlemist red": "Camellia japonica",
    "middlemists red": "Camellia japonica",
    "middlemist's camellia": "Camellia japonica",
    "middlemist camellia": "Camellia japonica",
    "middlemist": "Camellia japonica",
    "camellia": "Camellia japonica",
    "golden camellia": "Camellia nitidissima",
    "jade vine": "Strongylodon macrobotrys",
    "chocolate cosmos": "Cosmos atrosanguineus",
    "franklin tree": "Franklinia alatamaha",
    "gibraltar campion": "Silene tomentosa",
    "parrot's beak": "Lotus berthelotii",
    "parrots beak": "Lotus berthelotii",
    "koki'o": "Kokia cookei",
    "wood's cycad": "Encephalartos woodii",
    "welwitschia": "Welwitschia mirabilis",
    "dragon's blood tree": "Dracaena cinnabari",
    "black bat flower": "Tacca chantrieri",
    "monkey orchid": "Dracula simia",
    "bee orchid": "Ophrys apifera",
    "blue poppy": "Meconopsis betonicifolia",
    "himalayan blue poppy": "Meconopsis betonicifolia",
    "bleeding heart": "Lamprocapnos spectabilis",
    "rothschild's slipper orchid": "Paphiopedilum rothschildianum",
    "lady's slipper orchid": "Cypripedium calceolus",
    "fire lily": "Gloriosa superba",
    "flame lily": "Gloriosa superba",
    "bird of paradise": "Strelitzia reginae",
    "juliet rose": "Rosa",
    "rainbow eucalyptus": "Eucalyptus deglupta",
    "western underground orchid": "Rhizanthella gardneri",
    "silversword": "Argyroxiphium sandwicense",
    "silver sword": "Argyroxiphium sandwicense",
    "sakura": "Prunus serrulata",
    "cherry blossom": "Prunus serrulata",
    "wisteria": "Wisteria",
    "pitcher plant": "Nepenthes",
    "venus flytrap": "Dionaea muscipula",
    "sundew": "Drosera",
    "edelweiss": "Leontopodium alpinum",
    "snowdrop": "Galanthus",
    "king protea": "Protea cynaroides",
    "night blooming cereus": "Epiphyllum oxypetalum",
    "blue pea": "Clitoria ternatea",
    "madhumalti": "Combretum indicum",
    "kamini": "Murraya paniculata",
    "indian lotus": "Nelumbo nucifera",
    "aloe": "Aloe vera",
    "aloe vera": "Aloe vera",
    "snake plant": "Dracaena trifasciata",
    "monstera": "Monstera deliciosa",
    "money plant": "Epipremnum aureum",
    "bamboo": "Bambusoideae",
    "banyan": "Ficus benghalensis",
    "peepal": "Ficus religiosa",
    "ashoka": "Saraca asoca",
    "gulmohar": "Delonix regia",
    "amaltas": "Cassia fistula",
    "palash": "Butea monosperma",
    "flame of the forest": "Butea monosperma",
}

RARE_CULTIVARS: dict[str, dict[str, Any]] = {
    "middlemist's red": {
        "commonName": "Middlemist's Red",
        "scientificName": "Camellia japonica 'Middlemist's Red'",
        "lookupName": "Camellia japonica",
        "family": "Theaceae",
        "origin": "Bred in China; introduced to Britain in 1804 by John Middlemist. Only two widely known surviving specimens exist today (Chiswick House, London & Treaty House, Waitangi, New Zealand).",
        "description": "One of the world's rarest flowering plants, Middlemist's Red is a deep rose-pink Camellia japonica cultivar with layered velvet petals resembling a rose.",
        "safety": {"safe": True, "title": "Non-Toxic to Pets & Children", "detail": "Camellia japonica is generally considered non-toxic to cats, dogs, and horses."},
        "water": "Keep soil evenly moist (never soggy) with rainwater or soft filtered water.",
        "light": "Bright filtered light or gentle morning sun; protect from harsh afternoon heat.",
        "soil": "Acidic, humus-rich, well-draining ericaceous mix (pH 5.5–6.2).",
        "temp": "10°C–22°C cool conservatory climate with 50–65% humidity.",
    },
    "juliet rose": {
        "commonName": "Juliet Rose",
        "scientificName": "Rosa 'Ausjameson' (Juliet)",
        "lookupName": "Rosa",
        "family": "Rosaceae",
        "origin": "Bred in England by David Austin over 15 years (unveiled 2006 Chelsea Flower Show).",
        "description": "A rare luxury rosette rose displaying apricot-peach layered blooms with a soft tea fragrance.",
        "safety": {"safe": True, "title": "Non-Toxic Petals", "detail": "Petals are non-toxic to pets; handle thorny canes carefully."},
        "water": "Deep watering every 3–4 days at the soil base.",
        "light": "Full sunlight (6+ hours daily).",
        "soil": "Rich, slightly acidic loamy soil (pH 6.0–6.5).",
        "temp": "15°C–26°C temperate climate.",
    },
    "jade vine": {
        "commonName": "Jade Vine",
        "scientificName": "Strongylodon macrobotrys",
        "lookupName": "Strongylodon macrobotrys",
        "family": "Fabaceae",
        "origin": "Tropical rainforests of the Philippines (Luzon, Mindoro, Catanduanes).",
        "description": "A rare woody vine bearing luminous turquoise-jade claw-shaped flowers pollinated by bats.",
        "safety": {"safe": True, "title": "Verify Cultivar Safety", "detail": "Keep ornamental vines out of reach of chewing pets until confirmed."},
        "water": "Keep evenly moist in warm weather with active drainage.",
        "light": "Bright filtered sunlight in warm humid air.",
        "soil": "Humus-rich, well-aerating tropical potting mix.",
        "temp": "20°C–30°C with 65–85% humidity.",
    },
    "chocolate cosmos": {
        "commonName": "Chocolate Cosmos",
        "scientificName": "Cosmos atrosanguineus",
        "lookupName": "Cosmos atrosanguineus",
        "family": "Asteraceae",
        "origin": "Endemic to central Mexico; believed extinct in the wild and propagated since 1902.",
        "description": "A dark maroon-brown tuberous perennial famous for its rich vanilla-chocolate scent in warm sunshine.",
        "safety": {"safe": True, "title": "Generally Non-Toxic", "detail": "Non-toxic to pets and children; avoid ingesting tubers."},
        "water": "Moderate watering in growth; drier during winter dormancy.",
        "light": "Full direct sunlight (6+ hours daily).",
        "soil": "Fertile, light, well-draining sandy loam.",
        "temp": "15°C–26°C; shield tubers from frost.",
    },
    "franklin tree": {
        "commonName": "Franklin Tree",
        "scientificName": "Franklinia alatamaha",
        "lookupName": "Franklinia alatamaha",
        "family": "Theaceae",
        "origin": "Altamaha River valley, Georgia, USA; extinct in the wild since 1803.",
        "description": "A rare small ornamental tree producing fragrant white camellia-like late-summer flowers and crimson fall foliage.",
        "safety": {"safe": True, "title": "Non-Toxic Ornamental Tree", "detail": "Generally non-toxic to pets and children."},
        "water": "Keep soil evenly moist, especially while establishing.",
        "light": "Full sun to light afternoon shade.",
        "soil": "Acidic, humus-rich, well-draining loam (pH 5.0–6.0).",
        "temp": "Temperate climate; cold-hardy once established.",
    },
    "ghost orchid": {
        "commonName": "Ghost Orchid",
        "scientificName": "Dendrophylax lindenii",
        "lookupName": "Dendrophylax lindenii",
        "family": "Orchidaceae",
        "origin": "Swampy forests of southern Florida, Cuba, and the Bahamas.",
        "description": "A rare leafless epiphytic orchid with white nocturnal blooms sustained by green photosynthetic roots on tree bark.",
        "safety": {"safe": True, "title": "Protected Rare Species", "detail": "Legally protected in the wild — never collect wild specimens."},
        "water": "Frequent soft rainwater misting with strong airflow.",
        "light": "Dappled canopy shade.",
        "soil": "Epiphytic — mounted on bark, never potted in soil.",
        "temp": "20°C–30°C with 75–90% humidity.",
    },
}


def normalize_query(raw_query: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[\u2018\u2019\u201B\u02BC`]", "'", str(raw_query or ""))).strip()


def resolve_cultivar_meta(raw_query: str) -> dict[str, Any] | None:
    low = normalize_query(raw_query).lower()
    compact = re.sub(r"['’]", "", low)
    if low in RARE_CULTIVARS:
        return RARE_CULTIVARS[low]
    for key, meta in RARE_CULTIVARS.items():
        if key.replace("'", "") == compact or key in low or ("middlemist" in key and "middlemist" in compact):
            return meta
    return None

SESSION = requests.Session()
SESSION.headers.update({"User-Agent": USER_AGENT, "Accept": "application/json"})


def safe_get_json(url: str, params: dict[str, Any] | None = None, timeout: int = HTTP_TIMEOUT) -> Any | None:
    try:
        r = SESSION.get(url, params=params, timeout=timeout)
        if 200 <= r.status_code < 300:
            return r.json()
    except Exception:
        return None
    return None


def is_botanical_text(text: str | None) -> bool:
    if not text:
        return False
    return bool(
        re.search(
            r"\b(plant|plants|flower|flowers|flowering|species|genus|family|herb|shrub|tree|perennial|annual|vine|orchid|cactus|succulent|fern|blossom|petal|cultivar|flora|native to|botan|deciduous|evergreen|aquatic)\b",
            str(text),
            re.I,
        )
    )


def is_good_gbif_match(gbif: Any) -> bool:
    if not isinstance(gbif, dict):
        return False
    if gbif.get("matchType") == "NONE":
        return False
    rank = str(gbif.get("rank") or "").upper()
    canon = str(gbif.get("canonicalName") or "")
    if not canon or rank == "KINGDOM" or canon.lower() == "plantae":
        return False
    conf = gbif.get("confidence")
    if isinstance(conf, (int, float)) and conf < 70:
        return False
    return True


def strip_botanical_author(name: str) -> str:
    if not name:
        return ""
    cleaned = normalize_query(name)
    cleaned = re.sub(r"\s*'.*'\s*", " ", cleaned)
    cleaned = re.sub(r"\s*\([^)]*\)\s*", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    parts = cleaned.split(" ")
    if len(parts) >= 2 and re.match(r"^[A-Z][a-z-]+$", parts[0]) and re.match(r"^[a-z-]+$", parts[1]):
        if len(parts) >= 4 and re.match(r"^(var\.|subsp\.|ssp\.|f\.|×|x)$", parts[2], re.I):
            return " ".join(parts[:4])
        return " ".join(parts[:2])
    return cleaned


def is_usable_photo_url(url: str | None, title_hint: str = "") -> bool:
    if not url or not isinstance(url, str) or not url.startswith("https://"):
        return False
    low = url.lower()
    tlow = (title_hint or "").lower()
    if re.search(r"\.(svg|tif|tiff|pdf|djvu|ogg|ogv|webm|mp4)(\?|$)", low):
        return False
    bad = (
        "distribution_map",
        "range_map",
        "map_of",
        "coat_of_arms",
        "flag_of",
        "commons-logo",
        "question_book",
        "ambox",
        "icon_",
        "locator_map",
        "blank_map",
    )
    return not any(w in low or w in tlow for w in bad)


def extract_json_object(raw: str) -> dict[str, Any] | None:
    if not raw or not isinstance(raw, str):
        return None
    cleaned = re.sub(r"<think>[\s\S]*?</think>", "", raw, flags=re.I)
    cleaned = re.sub(r"```json\s*|```", "", cleaned, flags=re.I).strip()
    try:
        parsed = json.loads(cleaned)
        return parsed if isinstance(parsed, dict) else None
    except Exception:
        pass

    start = cleaned.find("{")
    if start == -1:
        return None
    depth = 0
    in_str = False
    esc = False
    for i in range(start, len(cleaned)):
        ch = cleaned[i]
        if esc:
            esc = False
            continue
        if ch == "\\":
            esc = True
            continue
        if ch == '"':
            in_str = not in_str
            continue
        if in_str:
            continue
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                try:
                    parsed = json.loads(cleaned[start : i + 1])
                    return parsed if isinstance(parsed, dict) else None
                except Exception:
                    return None
    return None


def analyze_and_compress_image(data_url: str, max_dim: int = 800, quality: int = 78) -> tuple[str, dict[str, Any]]:
    raw_b64 = data_url.split(",", 1)[1] if "," in data_url else data_url
    img_bytes = base64.b64decode(raw_b64)
    img = Image.open(io.BytesIO(img_bytes)).convert("RGB")

    # Compute fast chlorophyll / petal / stress metrics on 96x96 sample
    sample = img.resize((96, 96))
    pixels = list(sample.getdata())
    green = yellow = brown = flower = total = 0
    for r, g, b in pixels:
        if g > r * 1.07 and g > b * 1.07 and g > 42:
            green += 1
            total += 1
        elif (r > 165 and g < 120 and b < 140) or (r > 170 and b > 150 and g < 130) or (r > 200 and g > 170 and b < 90):
            flower += 1
            total += 1
        elif r > 130 and g > 120 and b < 95 and abs(r - g) < 55:
            yellow += 1
            total += 1
        elif r > 70 and r > g * 1.15 and g > b and r < 170:
            brown += 1
            total += 1

    green_ratio = green / total if total else 0.7
    flower_ratio = flower / total if total else 0.0
    stress_ratio = (yellow + brown * 1.3) / total if total else 0.12
    health_score = max(28, min(98, round(95 - stress_ratio * 68 + (4 if green_ratio > 0.65 else -6))))

    # Compress to lightweight JPEG for fast AI vision recognition
    w, h = img.size
    scale = min(1.0, max_dim / max(w, h))
    if scale < 1.0:
        img = img.resize((max(16, int(w * scale)), max(16, int(h * scale))), Image.LANCZOS)
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=quality, optimize=True)
    compact_b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    compact_url = f"data:image/jpeg;base64,{compact_b64}"

    return compact_url, {
        "healthScore": health_score,
        "greenRatio": round(green_ratio, 3),
        "flowerRatio": round(flower_ratio, 3),
        "yellowPixels": yellow,
        "brownPixels": brown,
    }


def detect_provider(api_key: str) -> str:
    k = (api_key or "").strip()
    if not k:
        return "none"
    if k.startswith(("AQ", "AIza")):
        return "gemini"
    if k.startswith("sk-or-"):
        return "openrouter"
    return "grok"


def resolve_api_key(provided: str | None = None) -> str:
    if provided and provided.strip():
        return provided.strip()
    return (
        os.getenv("GEMINI_API_KEY")
        or os.getenv("OPENROUTER_API_KEY")
        or os.getenv("XAI_API_KEY")
        or ""
    ).strip()


def google_custom_search(
    query: str,
    cse_key: str | None = None,
    cse_cx: str | None = None,
    image_search: bool = False,
    num: int = 6,
) -> list[dict[str, str]]:
    """Official Google Custom Search JSON API (web or image search, zero HTML scraping)."""
    key = (cse_key or os.getenv("GOOGLE_CSE_API_KEY") or "").strip()
    cx = (cse_cx or os.getenv("GOOGLE_CSE_CX") or "").strip()
    if not key or not cx or not (query or "").strip():
        return []
    params: dict[str, Any] = {
        "key": key,
        "cx": cx,
        "q": f"{query.strip()} plant flower" if image_search else f"{query.strip()} plant flower care",
        "num": max(1, min(10, num)),
        "safe": "active",
    }
    if image_search:
        params["searchType"] = "image"
    data = safe_get_json("https://www.googleapis.com/customsearch/v1", params=params)
    items = (data or {}).get("items") or []
    results: list[dict[str, str]] = []
    for item in items:
        link = item.get("link") or ""
        if not link.startswith(("http://", "https://")):
            continue
        if image_search:
            img_meta = item.get("image") or {}
            results.append(
                {
                    "url": link,
                    "thumb": img_meta.get("thumbnailLink") or "",
                    "title": (item.get("title") or "Google Image")[:70],
                    "source": "Google Images",
                }
            )
        else:
            results.append(
                {
                    "label": (item.get("title") or "Google Result")[:80],
                    "snippet": item.get("snippet") or "",
                    "url": link,
                    "displayLink": item.get("displayLink") or "google.com",
                    "source": "Google Search",
                }
            )
    return results


def parse_grounding_metadata(cand: dict[str, Any]) -> tuple[list[dict[str, str]], list[str]]:
    """Extract real snippets from groundingSupports -> groundingChunks plus webSearchQueries."""
    meta = cand.get("groundingMetadata") or {}
    chunks = meta.get("groundingChunks") or []
    supports = meta.get("groundingSupports") or []
    queries = [str(q).strip() for q in (meta.get("webSearchQueries") or []) if str(q).strip()][:4]

    snippets_by_idx: dict[int, str] = {}
    for sup in supports:
        seg_text = str((sup.get("segment") or {}).get("text") or "").strip()
        if not seg_text:
            continue
        for ci in sup.get("groundingChunkIndices") or []:
            if isinstance(ci, int):
                prev = snippets_by_idx.get(ci, "")
                if not prev:
                    snippets_by_idx[ci] = seg_text
                elif len(prev) < 180 and seg_text not in prev:
                    snippets_by_idx[ci] = f"{prev} {seg_text}"

    links: list[dict[str, str]] = []
    for idx, c in enumerate(chunks[:8]):
        web = c.get("web") or {}
        uri = web.get("uri") or ""
        if not uri:
            continue
        host = (urlparse(uri).hostname or "google.com").removeprefix("www.")
        links.append(
            {
                "label": web.get("title") or host or "Google Search Result",
                "snippet": snippets_by_idx.get(idx, "")[:220],
                "url": uri,
                "displayLink": host,
                "source": "Google Search Grounding",
            }
        )
    return links, queries


def call_ai_provider(
    prompt: str,
    api_key: str,
    image_data_url: str | None = None,
    use_google_grounding: bool = True,
    grok_model: str = "grok-4.7",
    gemini_model: str = "gemini-2.5-flash",
) -> dict[str, Any]:
    provider = detect_provider(api_key)
    if provider == "none":
        return {"text": None, "error": "NO_KEY", "model": None, "groundingLinks": [], "webSearchQueries": []}

    grounding_links: list[dict[str, str]] = []
    web_search_queries: list[str] = []

    if provider == "gemini":
        parts: list[dict[str, Any]] = [{"text": prompt}]
        if image_data_url:
            meta, b64 = image_data_url.split(",", 1) if "," in image_data_url else ("data:image/jpeg;base64", image_data_url)
            mime_match = re.search(r":(.*?);", meta)
            mime = mime_match.group(1) if mime_match else "image/jpeg"
            parts.append({"inline_data": {"mime_type": mime, "data": b64}})

        last_err = "Gemini API request failed"
        gemini_models = list(dict.fromkeys([gemini_model or "gemini-2.5-flash", "gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"]))
        for model in gemini_models:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
            for enable_search in ([True, False] if use_google_grounding else [False]):
                payload: dict[str, Any] = {
                    "contents": [{"parts": parts}],
                    "generationConfig": {"temperature": 0.25},
                }
                if enable_search:
                    payload["tools"] = [{"google_search": {}}]
                try:
                    r = SESSION.post(
                        url,
                        headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                        json=payload,
                        timeout=22,
                    )
                    data = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
                    if not r.ok:
                        last_err = (data.get("error") or {}).get("message") or f"HTTP {r.status_code}"
                        if r.status_code == 401 and api_key.startswith("AQ"):
                            last_err += " (New AQ. keys can take ~60 seconds to activate — wait briefly and retry.)"
                        if enable_search and r.status_code == 400:
                            continue
                        break
                    cand = ((data.get("candidates") or [{}])[0]) or {}
                    text_parts = (cand.get("content") or {}).get("parts") or []
                    text = "\n".join(p.get("text", "") for p in text_parts if not p.get("thought") and p.get("text")).strip()
                    grounding_links, web_search_queries = parse_grounding_metadata(cand)
                    if text:
                        suffix = " + Google Search" if (grounding_links or web_search_queries) else ""
                        return {
                            "text": text,
                            "error": None,
                            "model": f"Gemini ({model}){suffix}",
                            "groundingLinks": grounding_links,
                            "webSearchQueries": web_search_queries,
                        }
                except Exception as exc:
                    last_err = str(exc)
                    break
        return {"text": None, "error": last_err, "model": None, "groundingLinks": []}

    is_openrouter = provider == "openrouter"
    endpoint = "https://openrouter.ai/api/v1/chat/completions" if is_openrouter else "https://api.x.ai/v1/chat/completions"
    models = (
        ["openrouter/free", "nvidia/nemotron-3.5-super-vl:free", "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free"]
        if is_openrouter
        else list(dict.fromkeys([grok_model, "grok-4.7", "grok-2-vision-latest", "grok-2-vision-1212"]))
    )

    user_content: Any = (
        [{"type": "text", "text": prompt}, {"type": "image_url", "image_url": {"url": image_data_url}}]
        if image_data_url
        else prompt
    )
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
    if is_openrouter:
        headers["HTTP-Referer"] = "https://puls-cmd.github.io/Your-Planty/"
        headers["X-Title"] = "Your Planty Python"

    last_err = f"{'OpenRouter' if is_openrouter else 'Grok'} request failed"
    for model in models:
        try:
            r = requests.post(
                endpoint,
                headers=headers,
                json={
                    "model": model,
                    "temperature": 0.25,
                    "max_tokens": 900,
                    "messages": [
                        {"role": "system", "content": "You are Your Planty AI, an expert global botanist. Output valid raw JSON when asked."},
                        {"role": "user", "content": user_content},
                    ],
                },
                timeout=26,
            )
            data = r.json()
            if not r.ok:
                err_obj = data.get("error")
                last_err = err_obj.get("message") if isinstance(err_obj, dict) else (err_obj or f"HTTP {r.status_code}")
                continue
            content = ((data.get("choices") or [{}])[0].get("message") or {}).get("content")
            if isinstance(content, list):
                text = "\n".join(p if isinstance(p, str) else p.get("text", "") for p in content).strip()
            else:
                text = (content or "").strip()
            if text:
                label = f"OpenRouter ({model})" if is_openrouter else f"Grok ({model})"
                return {"text": text, "error": None, "model": label, "groundingLinks": []}
        except Exception as exc:
            last_err = str(exc)
    return {"text": None, "error": last_err, "model": None, "groundingLinks": []}


def resolve_plant_query(raw_query: str) -> tuple[str, str]:
    """Resolve rare cultivars, flower nicknames, regional names, and smart quotes."""
    q = normalize_query(raw_query)
    low = q.lower()
    no_apos = re.sub(r"'s\b", "", low).replace("'", "")
    cultivar = resolve_cultivar_meta(q)
    if cultivar:
        return cultivar["lookupName"], q
    if low in FLOWER_ALIASES:
        return FLOWER_ALIASES[low], q
    if no_apos in FLOWER_ALIASES:
        return FLOWER_ALIASES[no_apos], q
    for alias, latin in sorted(FLOWER_ALIASES.items(), key=lambda x: -len(x[0])):
        if re.search(rf"\b{re.escape(alias)}\b", low) and len(alias) >= 4:
            return latin, q
    return q, q


def research_plant_and_photos(
    raw_query: str,
    cse_key: str | None = None,
    cse_cx: str | None = None,
) -> dict[str, Any]:
    """Google-first live internet research & 8-tier real flower/plant photo finder."""
    cultivar_meta = resolve_cultivar_meta(raw_query)
    resolved, original = resolve_plant_query(raw_query)
    if not resolved:
        return {"error": "Empty query"}

    with ThreadPoolExecutor(max_workers=9) as pool:
        f_google = pool.submit(google_custom_search, original, cse_key, cse_cx, False, 6)
        f_google_img = pool.submit(google_custom_search, original, cse_key, cse_cx, True, 6)
        f_wiki_sum = pool.submit(safe_get_json, f"https://en.wikipedia.org/api/rest_v1/page/summary/{quote(resolved)}")
        f_wiki_search = pool.submit(
            safe_get_json,
            "https://en.wikipedia.org/w/api.php",
            {
                "action": "query",
                "generator": "search",
                "gsrsearch": resolved,
                "gsrlimit": 5,
                "prop": "extracts|pageimages",
                "exintro": 1,
                "explaintext": 1,
                "piprop": "thumbnail|original",
                "pithumbsize": 960,
                "format": "json",
                "origin": "*",
            },
        )
        f_wikidata = pool.submit(
            safe_get_json,
            "https://www.wikidata.org/w/api.php",
            {"action": "wbsearchentities", "search": original, "language": "en", "limit": 3, "format": "json"},
        )
        f_gbif = pool.submit(
            safe_get_json,
            "https://api.gbif.org/v1/species/match",
            {"name": resolved, "kingdom": "Plantae"},
        )
        f_gbif_search = pool.submit(
            safe_get_json,
            "https://api.gbif.org/v1/species/search",
            {"q": resolved, "highertaxonKey": 6, "limit": 4},
        )
        f_inat = pool.submit(
            safe_get_json,
            "https://api.inaturalist.org/v1/taxa",
            {"q": resolved, "iconic_taxa": "Plantae", "per_page": 6, "is_active": "true"},
        )
        f_commons = pool.submit(
            safe_get_json,
            "https://commons.wikimedia.org/w/api.php",
            {
                "action": "query",
                "generator": "search",
                "gsrnamespace": 6,
                "gsrsearch": f"{resolved} filetype:bitmap",
                "gsrlimit": 8,
                "prop": "imageinfo",
                "iiprop": "url|mime",
                "iiurlwidth": 960,
                "format": "json",
                "origin": "*",
            },
        )

        google_hits = f_google.result()
        google_img_hits = f_google_img.result()
        wiki_sum = f_wiki_sum.result()
        wiki_search = f_wiki_search.result()
        wikidata = f_wikidata.result()
        gbif_match = f_gbif.result()
        gbif_search = f_gbif_search.result()
        inat_data = f_inat.result()
        commons = f_commons.result()

    # Best Wikipedia entry (skipping disambiguation AND non-plant pages like movies/cars named Rose/Lotus!)
    best_wiki: dict[str, Any] | None = None
    if isinstance(wiki_sum, dict) and wiki_sum.get("type") != "disambiguation" and is_botanical_text(wiki_sum.get("extract") or wiki_sum.get("description")):
        best_wiki = wiki_sum
    elif isinstance(wiki_search, dict):
        pages = sorted(((wiki_search.get("query") or {}).get("pages") or {}).values(), key=lambda p: p.get("index", 99))
        bot_pages = [p for p in pages if is_botanical_text(p.get("extract") or "")]
        if bot_pages:
            p0 = bot_pages[0]
            best_wiki = {
                "title": p0.get("title"),
                "extract": p0.get("extract"),
                "thumbnail": p0.get("thumbnail"),
                "originalimage": p0.get("original"),
                "content_urls": {"desktop": {"page": f"https://en.wikipedia.org/?curid={p0.get('pageid')}"}},
            }

    if not is_good_gbif_match(gbif_match):
        ft_hits = (gbif_search or {}).get("results") or []
        gbif_match = next((r for r in ft_hits if is_good_gbif_match(r)), None)

    # Strictly filter iNaturalist to Plantae (prevents animal false hits like Jade Vine whipsnake!)
    inat_results = [t for t in ((inat_data or {}).get("results") or []) if t.get("iconic_taxon_name") == "Plantae"]
    inat_taxon = inat_results[0] if inat_results else None
    taxon_key = (gbif_match or {}).get("usageKey") or (gbif_match or {}).get("speciesKey")
    inat_id = (inat_taxon or {}).get("id")

    raw_sci = (
        (cultivar_meta or {}).get("scientificName")
        or (gbif_match or {}).get("canonicalName")
        or (inat_taxon or {}).get("name")
        or strip_botanical_author((gbif_match or {}).get("scientificName", ""))
        or resolved
    )
    sci_name = cultivar_meta["scientificName"] if cultivar_meta else (strip_botanical_author(raw_sci) or raw_sci)
    common_name = (
        (cultivar_meta or {}).get("commonName")
        or (best_wiki or {}).get("title")
        or (inat_taxon or {}).get("preferred_common_name")
        or original.title()
    )

    # Secondary parallel calls: GBIF occurrences, iNaturalist recent wild sightings, OpenAlex papers
    with ThreadPoolExecutor(max_workers=3) as pool:
        f_occ = (
            pool.submit(safe_get_json, "https://api.gbif.org/v1/occurrence/search", {"taxonKey": taxon_key, "limit": 16})
            if taxon_key
            else None
        )
        f_obs = (
            pool.submit(
                safe_get_json,
                "https://api.inaturalist.org/v1/observations",
                {"taxon_id": inat_id, "order_by": "created_at", "per_page": 4, "photos": "true"},
            )
            if inat_id
            else None
        )
        f_oa = pool.submit(
            safe_get_json,
            "https://api.openalex.org/works",
            {"search": f"{sci_name} plant", "per-page": 3, "sort": "relevance_score:desc"},
        )
        gbif_occ = f_occ.result() if f_occ else None
        inat_obs = f_obs.result() if f_obs else None
        openalex = f_oa.result()

    # Build deduplicated real photo candidate list
    candidates: list[dict[str, Any]] = []
    seen: set[str] = set()

    def push_photo(url: str | None, source: str, score: int, hint: str = "") -> None:
        if url and url not in seen and is_usable_photo_url(url, hint):
            seen.add(url)
            candidates.append({"url": url, "source": source, "score": score})

    for gi in google_img_hits:
        push_photo(gi.get("url"), "Google Images", 100, gi.get("title", ""))
        push_photo(gi.get("thumb"), "Google Images", 96, gi.get("title", ""))

    if best_wiki:
        th = (best_wiki.get("thumbnail") or {}).get("source")
        og = (best_wiki.get("originalimage") or {}).get("source")
        push_photo(th, "Wikipedia Photo", 98, best_wiki.get("title", ""))
        push_photo(og, "Wikipedia Photo", 95, best_wiki.get("title", ""))

    for p in sorted((((wiki_search or {}).get("query") or {}).get("pages") or {}).values(), key=lambda x: x.get("index", 99)):
        push_photo((p.get("thumbnail") or {}).get("source"), "Wikipedia Photo", 90, p.get("title", ""))

    for t in inat_results:
        dp = t.get("default_photo") or {}
        push_photo(dp.get("large_url") or dp.get("medium_url"), "iNaturalist Photo", 94, t.get("name", ""))
        push_photo(dp.get("medium_url"), "iNaturalist Photo", 89, t.get("name", ""))

    for obs in (inat_obs or {}).get("results") or []:
        ph = (obs.get("photos") or [{}])[0]
        if ph.get("url"):
            push_photo(ph["url"].replace("/square.", "/large."), "iNaturalist Field Photo", 88)

    for p in sorted((((commons or {}).get("query") or {}).get("pages") or {}).values(), key=lambda x: x.get("index", 99)):
        info = (p.get("imageinfo") or [{}])[0]
        mime = info.get("mime", "")
        if mime and not re.match(r"image/(jpeg|jpg|png|webp)", mime, re.I):
            continue
        tlow = (p.get("title") or "").lower()
        sc = 60 if any(k in tlow for k in ("herbarium", "illustration", "drawing", "specimen")) else 82
        push_photo(info.get("thumburl") or info.get("url"), "Wikimedia Commons", sc, p.get("title", ""))

    for occ in (gbif_occ or {}).get("results") or []:
        for m in occ.get("media") or []:
            if m.get("identifier"):
                push_photo(m["identifier"], "GBIF Botanical Photo", 74)

    candidates.sort(key=lambda x: -x["score"])
    candidates = candidates[:8]

    # Distribution countries
    country_counts: dict[str, int] = {}
    for occ in (gbif_occ or {}).get("results") or []:
        c = occ.get("country")
        if c:
            country_counts[c] = country_counts.get(c, 0) + 1
    top_countries = [k for k, _ in sorted(country_counts.items(), key=lambda kv: -kv[1])[:6]]

    sightings = [
        {
            "place": o.get("place_guess") or "Wild location",
            "date": o.get("observed_on") or (o.get("created_at") or "")[:10] or "Recent",
            "observer": (o.get("user") or {}).get("login") or "iNaturalist contributor",
            "url": o.get("uri") or f"https://www.inaturalist.org/observations/{o.get('id')}",
        }
        for o in (inat_obs or {}).get("results") or []
    ]

    papers = [
        {
            "title": w.get("title") or "Botanical study",
            "year": w.get("publication_year") or "",
            "citations": w.get("cited_by_count") or 0,
            "journal": ((w.get("primary_location") or {}).get("source") or {}).get("display_name") or "OpenAlex",
            "url": w.get("doi") or w.get("id") or "",
        }
        for w in (openalex or {}).get("results") or []
    ]

    desc = (cultivar_meta or {}).get("description") or (best_wiki or {}).get("extract") or ""
    if not desc and wikidata:
        sr = (wikidata.get("search") or [{}])[0]
        desc = sr.get("description") or ""
    if not desc and google_hits:
        desc = google_hits[0].get("snippet") or ""
    if not desc:
        desc = f"{common_name} ({sci_name}) is documented in global botanical databases."

    low_desc = desc.lower()
    origin = (
        (cultivar_meta or {}).get("origin")
        or (
            desc[low_desc.index("native to") : low_desc.index("native to") + 130].split(".")[0]
            if "native to" in low_desc
            else (f"Documented in {', '.join(top_countries[:4])}" if top_countries else "Global distribution — see live sources below.")
        )
    )

    taxonomy = " › ".join(
        part
        for part in [
            (gbif_match or {}).get("kingdom") or "Plantae",
            (gbif_match or {}).get("phylum"),
            (gbif_match or {}).get("class"),
            (gbif_match or {}).get("order"),
            (gbif_match or {}).get("family"),
            (gbif_match or {}).get("genus"),
            (gbif_match or {}).get("species") or sci_name,
        ]
        if part
    )

    wiki_url = (
        ((best_wiki or {}).get("content_urls") or {}).get("desktop", {}).get("page")
        or (inat_taxon or {}).get("wikipedia_url")
        or f"https://en.wikipedia.org/wiki/Special:Search?search={quote(resolved)}"
    )
    google_url = f"https://www.google.com/search?q={quote(f'{common_name} {sci_name} plant care')}"
    google_img_url = f"https://www.google.com/search?tbm=isch&q={quote(f'{common_name} {sci_name} flower')}"
    google_lens_url = "https://lens.google.com/"

    sources = [
        {"label": "Google Search", "url": google_url},
        {"label": "Google Images", "url": google_img_url},
        {"label": "Google Lens", "url": google_lens_url},
    ]
    for gh in google_hits[:3]:
        sources.append({"label": gh["label"][:42], "url": gh["url"]})
    sources.extend(
        [
            {"label": "Wikipedia", "url": wiki_url},
            {
                "label": "iNaturalist",
                "url": f"https://www.inaturalist.org/taxa/{inat_id}" if inat_id else f"https://www.inaturalist.org/search?q={quote(resolved)}",
            },
            {
                "label": "GBIF",
                "url": f"https://www.gbif.org/species/{taxon_key}" if taxon_key else f"https://www.gbif.org/species/search?q={quote(resolved)}",
            },
            {"label": "Kew POWO", "url": f"https://powo.science.kew.org/?q={quote(sci_name)}"},
        ]
    )

    has_native_google = bool(google_hits)
    google_results = list(google_hits)
    if not has_native_google:
        if best_wiki:
            w_url = ((best_wiki.get("content_urls") or {}).get("desktop") or {}).get("page")
            if w_url:
                google_results.append(
                    {
                        "label": f"{common_name} — Wikipedia",
                        "snippet": (best_wiki.get("extract") or "")[:220],
                        "url": w_url,
                        "displayLink": "en.wikipedia.org",
                        "source": "Live Web (Wikipedia)",
                    }
                )
        if inat_id:
            google_results.append(
                {
                    "label": f"{common_name} — iNaturalist",
                    "snippet": f"{(inat_taxon or {}).get('observations_count') or 0:,} real-world observations ({conservation}).",
                    "url": f"https://www.inaturalist.org/taxa/{inat_id}",
                    "displayLink": "inaturalist.org",
                    "source": "Live Web (iNaturalist)",
                }
            )
        if taxon_key:
            google_results.append(
                {
                    "label": f"{sci_name} — GBIF Global Registry",
                    "snippet": f"Taxonomy: {taxonomy}.",
                    "url": f"https://www.gbif.org/species/{taxon_key}",
                    "displayLink": "gbif.org",
                    "source": "Live Web (GBIF)",
                }
            )

    google_images = (
        [
            {"url": gi.get("thumb") or gi["url"], "fullUrl": gi["url"], "title": gi.get("title") or common_name, "source": "Google Images"}
            for gi in google_img_hits[:6]
        ]
        if google_img_hits
        else [
            {"url": c["url"], "fullUrl": c["url"], "title": common_name, "source": c["source"]}
            for c in candidates[:6]
        ]
    )

    search_mode = "Google Custom Search" if has_native_google else "Live Botanical Web"

    conservation_raw = ((inat_taxon or {}).get("conservation_status") or {}).get("status_name")
    conservation = conservation_raw.replace("_", " ").title() if conservation_raw else ("Threatened" if (inat_taxon or {}).get("threatened") else "Not Listed / Common")

    return {
        "commonName": common_name,
        "scientificName": sci_name,
        "family": (cultivar_meta or {}).get("family") or (gbif_match or {}).get("family") or (inat_taxon or {}).get("iconic_taxon_name") or "Plantae",
        "origin": origin,
        "healthScore": 92,
        "conditionTitle": "Rare Cultivar Record" if cultivar_meta else "Verified Live Record",
        "conditionStatus": "healthy",
        "conditionDetail": (
            "Verified rare cultivar profile paired with live species imagery & research."
            if cultivar_meta
            else "Retrieved live from global botanical registries & web search."
        ),
        "description": desc[:420] + ("..." if len(desc) > 420 else ""),
        "safety": (cultivar_meta or {}).get("safety") or {
            "safe": "toxic" not in low_desc and "poison" not in low_desc,
            "title": "Caution: Potential Toxicity" if ("toxic" in low_desc or "poison" in low_desc) else "Verify Cultivar Safety",
            "detail": (
                "Botanical records mention potential toxicity. Keep out of reach of pets and children."
                if ("toxic" in low_desc or "poison" in low_desc)
                else "Always double-check toxicity for your exact cultivar before placing near pets or children."
            ),
        },
        "water": (cultivar_meta or {}).get("water") or "Moderate watering when top 1–2 inches of soil dry (adjust for succulent/aquatic species).",
        "light": (cultivar_meta or {}).get("light") or "Bright sunlight or filtered indirect light matching native habitat.",
        "soil": (cultivar_meta or {}).get("soil") or "Well-draining, organic-rich potting mix suitable for the species.",
        "temp": (cultivar_meta or {}).get("temp") or "16°C–29°C with balanced ambient airflow.",
        "nurtureSteps": [
            "Check soil moisture depth before each watering to prevent root rot.",
            "Match sunlight duration to native habitat described above.",
            "Inspect leaf undersides weekly for aphids, mites, or fungal spots.",
            "Use Google Search or Kew POWO links in Live Research for regional cultivars.",
        ],
        "thumbnailUrl": candidates[0]["url"] if candidates else None,
        "fallbackThumbnailUrl": candidates[1]["url"] if len(candidates) > 1 else None,
        "photoCandidates": candidates,
        "photoSource": candidates[0]["source"] if candidates else None,
        "rawQuery": original,
        "googleResults": google_results,
        "googleSummary": desc[:340],
        "googleQueries": [original],
        "liveResearch": {
            "query": sci_name,
            "searchEngine": "Google",
            "searchEngineMode": search_mode,
            "hasNativeGoogle": has_native_google,
            "googleUrls": {"web": google_url, "images": google_img_url, "lens": google_lens_url},
            "googleSummary": desc[:340],
            "googleQueries": [original],
            "googleResults": google_results,
            "googleImages": google_images,
            "updatedAt": datetime.now(timezone.utc).strftime("%H:%M:%S UTC"),
            "onlineSources": sum([bool(best_wiki), bool(taxon_key), bool(inat_id), bool(papers), bool(sightings), bool(google_hits)]),
            "gbifCount": (gbif_occ or {}).get("count") if isinstance(gbif_occ, dict) else None,
            "inatCount": (inat_taxon or {}).get("observations_count"),
            "conservation": conservation,
            "rank": (gbif_match or {}).get("rank") or (inat_taxon or {}).get("rank") or "SPECIES",
            "taxonomy": taxonomy,
            "topCountries": top_countries,
            "sightings": sightings,
            "papers": papers,
            "sources": sources,
        },
    }


# =====================================================================
# Routes: Frontend + Python Live Research / Vision / Voice / Image Proxy
# =====================================================================
@app.route("/api/health")
def api_health() -> Response:
    return jsonify(
        {
            "status": "ok",
            "app": "Your Planty (Python Server)",
            "searchEngine": "Google (Custom Search + Gemini Grounding)",
            "hasServerApiKey": bool(resolve_api_key()),
            "primaryVision": "gemini",
            "hasGoogleCSE": bool(os.getenv("GOOGLE_CSE_API_KEY") and os.getenv("GOOGLE_CSE_CX")),
            "aliasesCount": len(FLOWER_ALIASES),
        }
    )


@app.route("/api/research")
def api_research() -> Response:
    q = (request.args.get("q") or "").strip()
    if not q:
        return jsonify({"error": "Missing query parameter ?q="}), 400
    cse_key = request.headers.get("X-Google-CSE-Key")
    cse_cx = request.headers.get("X-Google-CSE-CX")
    return jsonify(research_plant_and_photos(q, cse_key=cse_key, cse_cx=cse_cx))


@app.route("/api/google-search", methods=["POST"])
def api_google_search() -> Response:
    """In-app Google Search (zero CORS, official Google CSE + Gemini Grounding + botanical web fallback)."""
    body = request.get_json(silent=True) or {}
    query = (body.get("query") or "").strip()
    lang = body.get("lang") or "English"
    api_key = resolve_api_key(body.get("apiKey"))
    gemini_model = body.get("geminiModel") or "gemini-2.5-flash"
    cse_key = body.get("cseKey")
    cse_cx = body.get("cseCx")

    if not query:
        return jsonify({"error": "Empty query"}), 400

    with ThreadPoolExecutor(max_workers=3) as pool:
        f_base = pool.submit(research_plant_and_photos, query, cse_key, cse_cx)
        f_ai = (
            pool.submit(
                call_ai_provider,
                f'Search Google for "{query}" (plant/flower). Give a concise factual answer in {lang} (3 plain sentences) covering botanical name, origin, care, and safety.',
                api_key,
                None,
                True,
                "grok-4.7",
                gemini_model,
            )
            if detect_provider(api_key) == "gemini"
            else None
        )
        base = f_base.result()
        ai_res = f_ai.result() if f_ai else None

    lr = base.get("liveResearch") or {}
    merged: list[dict[str, str]] = []
    seen: set[str] = set()
    for item in ((ai_res or {}).get("groundingLinks") or []) + (lr.get("googleResults") or []):
        u = item.get("url")
        if u and u not in seen:
            seen.add(u)
            merged.append(item)

    has_native = bool(lr.get("hasNativeGoogle") or (ai_res or {}).get("groundingLinks"))
    mode = (
        "Google Custom Search"
        if lr.get("hasNativeGoogle")
        else ("Gemini + Google Search" if (ai_res or {}).get("text") else "Live Botanical Web")
    )
    return jsonify(
        {
            "query": query,
            "updatedAt": datetime.now(timezone.utc).strftime("%H:%M:%S UTC"),
            "searchEngine": "Google",
            "searchEngineMode": mode,
            "hasNativeGoogle": has_native,
            "googleUrls": lr.get("googleUrls") or {},
            "googleSummary": ((ai_res or {}).get("text") or lr.get("googleSummary") or "")[:420],
            "googleQueries": (ai_res or {}).get("webSearchQueries") or [query],
            "googleResults": merged[:8],
            "googleImages": lr.get("googleImages") or [],
        }
    )


@app.route("/api/identify", methods=["POST"])
def api_identify() -> Response:
    body = request.get_json(silent=True) or {}
    image_data_url = body.get("image") or ""
    lang = body.get("lang") or "English"
    api_key = resolve_api_key(body.get("apiKey"))
    gemini_model = body.get("geminiModel") or "gemini-2.5-flash"
    grok_model = body.get("grokModel") or "grok-4.7"
    cse_key = body.get("cseKey")
    cse_cx = body.get("cseCx")

    if not image_data_url:
        return jsonify({"error": "Missing image data URL"}), 400

    try:
        compact_url, metrics = analyze_and_compress_image(image_data_url)
    except Exception as exc:
        return jsonify({"error": f"Invalid image: {exc}"}), 400

    ai_err = None
    if api_key:
        prompt = (
            f"Identify the exact plant or flower in this photo. Use web/Google search if available to verify its exact name.\n"
            f"Reply ONLY with a single JSON object in {lang} (no markdown):\n"
            "{\n"
            '  "commonName": "exact common name",\n'
            '  "scientificName": "Latin binomial name",\n'
            '  "family": "botanical family",\n'
            '  "origin": "native region and habitat",\n'
            f'  "healthScore": {metrics["healthScore"]},\n'
            '  "conditionTitle": "short 2-4 word status",\n'
            '  "conditionStatus": "healthy",\n'
            '  "conditionDetail": "visual diagnosis of leaf/flower health",\n'
            '  "description": "2 concise sentences",\n'
            '  "safety": {"safe": true, "title": "safety badge", "detail": "toxicity note"},\n'
            '  "water": "watering schedule",\n'
            '  "light": "light needs",\n'
            '  "soil": "soil mix",\n'
            '  "temp": "temp & humidity",\n'
            '  "nurtureSteps": ["step 1", "step 2", "step 3", "step 4"]\n'
            "}"
        )
        res = call_ai_provider(prompt, api_key, compact_url, use_google_grounding=True, grok_model=grok_model, gemini_model=gemini_model)
        if res["text"]:
            parsed = extract_json_object(res["text"])
            if parsed and (parsed.get("commonName") or parsed.get("scientificName")):
                # Enrich with live Google Search + botanical registries!
                enriched = research_plant_and_photos(
                    parsed.get("scientificName") or parsed.get("commonName"),
                    cse_key=cse_key,
                    cse_cx=cse_cx,
                )
                parsed["liveResearch"] = enriched.get("liveResearch")
                if res["groundingLinks"]:
                    parsed["googleResults"] = (res["groundingLinks"] + (enriched.get("googleResults") or []))[:8]
                    parsed["googleQueries"] = res.get("webSearchQueries") or [parsed.get("commonName", "")]
                    parsed["googleSummary"] = parsed.get("description") or ""
                    parsed["liveResearch"]["googleResults"] = parsed["googleResults"]
                    parsed["liveResearch"]["googleQueries"] = parsed["googleQueries"]
                    parsed["liveResearch"]["hasNativeGoogle"] = True
                    parsed["liveResearch"]["searchEngineMode"] = "Gemini + Google Search"
                    parsed["liveResearch"]["sources"] = [
                        {"label": gl["label"][:42], "url": gl["url"]} for gl in res["groundingLinks"][:3]
                    ] + parsed["liveResearch"]["sources"]
                parsed["uploadedPhoto"] = compact_url
                parsed["photoSource"] = f"Python AI ({res['model']})"
                return jsonify(parsed)
        ai_err = res["error"] or "Could not parse AI response"

    is_flowering = metrics["flowerRatio"] > 0.08
    is_low_green = metrics["greenRatio"] < 0.35 and not is_flowering
    return jsonify(
        {
            "commonName": "Flowering Plant" if is_flowering else ("Succulent / Woody Plant" if is_low_green else "Broadleaf Plant"),
            "scientificName": f"API Error: {ai_err}" if ai_err else "Add Free Gemini (AQ... / AIza...) or OpenRouter Key",
            "family": "Python Local Scan",
            "origin": "Connect a free Google AI Studio key (AQ... or AIza...) for Google Search-grounded photo recognition.",
            "healthScore": metrics["healthScore"],
            "conditionTitle": "Healthy Foliage" if metrics["healthScore"] >= 75 else ("Mild Stress" if metrics["healthScore"] >= 50 else "Moisture / Nutrient Stress"),
            "conditionStatus": "healthy" if metrics["healthScore"] >= 75 else ("warning" if metrics["healthScore"] >= 50 else "critical"),
            "conditionDetail": f"Python Pillow pixel analysis detected {round(metrics['greenRatio'] * 100)}% green foliage and {round(metrics['flowerRatio'] * 100)}% floral pigment.",
            "description": ai_err or "Analyzed locally in Python. Add a free Gemini key (AQ... or AIza...) in Settings for Google-grounded exact flower & plant naming.",
            "safety": {"safe": True, "title": "Species Unconfirmed", "detail": "Verify exact species before placing near pets or children."},
            "water": "Water when top 1–2 inches of soil feel dry.",
            "light": "Bright indirect sunlight (4–6 hours daily).",
            "soil": "Well-draining potting mix.",
            "temp": "18°C–28°C ambient range.",
            "nurtureSteps": [
                "Add a free Google Gemini (AQ... or AIza...) key in Settings to enable official Google Search grounding.",
                "Or search any flower name in the top bar (works immediately with zero key!).",
                "Use Google Lens for instant visual lookup on mobile.",
            ],
            "needsKeyHint": True,
            "apiErrorMessage": ai_err,
            "uploadedPhoto": compact_url,
            "photoSource": "Python Local Scan",
        }
    )


@app.route("/api/ask", methods=["POST"])
def api_ask() -> Response:
    body = request.get_json(silent=True) or {}
    question = (body.get("question") or "").strip()
    plant = body.get("plant") or {}
    lang = body.get("lang") or "English"
    api_key = resolve_api_key(body.get("apiKey"))
    gemini_model = body.get("geminiModel") or "gemini-2.5-flash"
    grok_model = body.get("grokModel") or "grok-4.7"
    cse_key = body.get("cseKey")
    cse_cx = body.get("cseCx")

    if not question:
        return jsonify({"error": "Empty question"}), 400

    live = research_plant_and_photos(plant.get("scientificName") or plant.get("commonName") or question, cse_key=cse_key, cse_cx=cse_cx)
    if api_key:
        prompt = (
            f"Plant: {plant.get('commonName', live['commonName'])} ({plant.get('scientificName', live['scientificName'])})\n"
            f"Live Research Summary: {live.get('description', '')}\n"
            f"Conservation: {(live.get('liveResearch') or {}).get('conservation', 'Unknown')}\n"
            f"User Question: {question}\n"
            f"Answer clearly in 2–4 concise spoken-friendly sentences in {lang} (no markdown)."
        )
        res = call_ai_provider(prompt, api_key, None, use_google_grounding=True, grok_model=grok_model, gemini_model=gemini_model)
        if res["text"]:
            srcs = res["groundingLinks"] or (live.get("liveResearch") or {}).get("sources", [])[:3]
            return jsonify({"text": res["text"], "sources": srcs})

    return jsonify({"text": live.get("description", "Search a plant name for live internet facts."), "sources": (live.get("liveResearch") or {}).get("sources", [])[:3]})


@app.route("/api/image-proxy")
def api_image_proxy() -> Response:
    url = (request.args.get("url") or "").strip()
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.hostname not in ALLOWED_IMAGE_HOSTS:
        return jsonify({"error": "Host not allowed"}), 403
    try:
        r = SESSION.get(url, timeout=10)
        if r.status_code != 200:
            return jsonify({"error": f"Upstream {r.status_code}"}), r.status_code
        return Response(r.content, content_type=r.headers.get("Content-Type", "image/jpeg"))
    except Exception as exc:
        return jsonify({"error": str(exc)}), 502


@app.route("/")
def serve_index() -> Response:
    return send_from_directory(WEB_DIR, "index.html")


@app.route("/<path:filename>")
def serve_static(filename: str) -> Response:
    target = WEB_DIR / filename
    if target.is_file() and WEB_DIR in target.resolve().parents:
        return send_from_directory(WEB_DIR, filename)
    return send_from_directory(WEB_DIR, "index.html")


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    print(f"\n  Your Planty (Python Server) running at http://localhost:{port}/\n")
    app.run(host="0.0.0.0", port=port, debug=False)
