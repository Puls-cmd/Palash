FROM python:3.12-slim

WORKDIR /app
COPY python-app/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY index.html styles.css app.js plant-engine.js i18n.js voice-ai.js manifest.json sw.js icon-192.png icon-512.png ./
COPY python-app/app.py ./app.py

ENV PORT=5000
EXPOSE 5000
CMD ["sh", "-c", "gunicorn app:app --bind 0.0.0.0:${PORT:-5000} --workers 2 --threads 4 --timeout 60"]
