const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8008').replace(/\/$/, '');

export type ScoutRequest = {
  objective: string;
  domain: 'genome' | 'gene' | 'virus' | 'taxonomy' | 'biosample' | 'organelle' | 'auto';
  identifier_type: 'taxon' | 'accession' | 'gene_id' | 'gene_symbol' | 'biosample' | 'bioproject' | 'assembly_name' | 'auto';
  identifier: string;
  organism: string;
  output_goal: 'metadata_report' | 'download_summary' | 'download_package' | 'annotation_report' | 'sequence_report' | 'product_report' | 'taxonomy_report';
  include_sequences: boolean;
  include_annotation: boolean;
  prefer_cli: boolean;
  run_live_preview: boolean;
};

export type EndpointPlan = {
  label: string;
  method: 'GET' | 'POST';
  path: string;
  reason: string;
  parameters: Record<string, unknown>;
  body?: Record<string, unknown> | null;
  safe_default: boolean;
};

export type ScoutResponse = {
  title: string;
  summary: string;
  endpoint_plan: EndpointPlan[];
  expected_outputs: string[];
  ingestion_plan: string[];
  risk_notes: string[];
  preview: { attempted: boolean; ok: boolean; status_code?: number | null; note: string; sample?: unknown };
  artifacts: {
    readme_data_md: string;
    dataset_manifest_json: string;
    ncbi_fetch_plan_py: string;
    duckdb_ingestion_sql: string;
    quality_checklist_md: string;
    curl_examples_md: string;
  };
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) }
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${await res.text()}`);
  return res.json();
}

export const api = {
  health: () => request<Record<string, unknown>>('/api/v1/bio-scout/health'),
  plan: (payload: ScoutRequest) => request<ScoutResponse>('/api/v1/bio-scout/plan', { method: 'POST', body: JSON.stringify(payload) })
};
