# BioDataset Scout / NCBI Dataset Planner

A bioinformatics acquisition planner for NCBI Datasets v2 that infers biological domain and identifier type, ranks suitable endpoints, blocks unsafe bulk previews, and generates reproducible acquisition/ingestion artifacts rather than downloading large datasets blindly.

## Engineering profile

This repository demonstrates:

- Structured endpoint catalogue for genome, gene, virus, taxonomy, BioSample, and organelle resources
- Intent and identifier inference across taxa, accessions, GeneIDs, symbols, and BioSamples
- Preview-first safety policy that avoids heavy package downloads by default
- Generated Python fetch plans, curl examples, dataset manifests, and quality checklists
- Generated DuckDB ingestion SQL and separation of raw JSON, normalized JSONL, analytical tables, and sequence files
- Checksums/provenance in acquisition manifests
- FastAPI + Svelte planner interface

## Reliability and scope

The system is an acquisition planner and safe execution helper; it should not be described as a large-scale sequence processing pipeline or full bioinformatics analysis suite.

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
