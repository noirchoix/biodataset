# BioDataset Scout / NCBI Dataset Planner

A niche bioinformatics dataset planning app. It does not accept large dataset uploads. Instead it maps a biological objective and identifier to safe NCBI Datasets v2 REST API calls, then generates reproducible acquisition and ingestion artifacts.

## Features

- NCBI genome, gene, virus, taxonomy, BioSample and organelle planning
- Endpoint recommendation with safe preview-first policy
- Optional live preview for safe metadata/download-summary endpoints
- Human-approved bulk download policy
- README_DATA.md generation
- dataset_manifest.json generation
- ncbi_fetch_plan.py generation
- DuckDB ingestion SQL sketch
- Data quality checklist
- Curl examples
- Scientific data console UI

## Backend

```bash
cd apps/api
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8008
```

## Frontend

```bash
cd apps/web
npm install --registry=https://registry.npmjs.org/
cp .env.example .env
npm run dev -- --host 0.0.0.0
```

Set `apps/web/.env`:

```env
VITE_API_BASE_URL=http://localhost:8008
```

## Policy

The app starts with metadata and `download_summary` endpoints. Package download endpoints are generated as implementation instructions but are not used as live previews.
