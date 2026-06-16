<script lang="ts">
  import { api, type ScoutRequest, type ScoutResponse } from '$lib/api/client';

  let objective = $state('Find genome metadata and safe acquisition steps for a target organism before downloading any sequence package.');
  let domain = $state<ScoutRequest['domain']>('auto');
  let identifierType = $state<ScoutRequest['identifier_type']>('auto');
  let identifier = $state('9606');
  let organism = $state('Homo sapiens');
  let outputGoal = $state<ScoutRequest['output_goal']>('metadata_report');
  let includeSequences = $state(false);
  let includeAnnotation = $state(true);
  let preferCli = $state(false);
  let runLivePreview = $state(false);
  let result = $state<ScoutResponse | null>(null);
  let loading = $state(false);
  let error = $state('');
  let copied = $state('');
  let activeArtifact = $state<keyof ScoutResponse['artifacts']>('readme_data_md');

  const domains: ScoutRequest['domain'][] = ['auto', 'genome', 'gene', 'virus', 'taxonomy', 'biosample', 'organelle'];
  const goals: ScoutRequest['output_goal'][] = ['metadata_report', 'download_summary', 'download_package', 'annotation_report', 'sequence_report', 'product_report', 'taxonomy_report'];
  const idTypes: ScoutRequest['identifier_type'][] = ['auto', 'taxon', 'accession', 'gene_id', 'gene_symbol', 'biosample', 'bioproject', 'assembly_name'];

  const artifactLabels: Record<keyof ScoutResponse['artifacts'], string> = {
    readme_data_md: 'README_DATA.md',
    dataset_manifest_json: 'dataset_manifest.json',
    ncbi_fetch_plan_py: 'ncbi_fetch_plan.py',
    duckdb_ingestion_sql: 'duckdb_ingestion.sql',
    quality_checklist_md: 'QUALITY_CHECKLIST.md',
    curl_examples_md: 'curl_examples.md'
  };

  async function generatePlan() {
    loading = true;
    error = '';
    try {
      result = await api.plan({
        objective,
        domain,
        identifier_type: identifierType,
        identifier,
        organism,
        output_goal: outputGoal,
        include_sequences: includeSequences,
        include_annotation: includeAnnotation,
        prefer_cli: preferCli,
        run_live_preview: runLivePreview
      });
    } catch (e) {
      error = e instanceof Error ? e.message : 'Planning failed';
    } finally {
      loading = false;
    }
  }

  async function copy(label: string, text: string) {
    await navigator.clipboard.writeText(text);
    copied = label;
    setTimeout(() => (copied = ''), 1200);
  }

  const activeArtifactText = $derived(result ? result.artifacts[activeArtifact] : '');
</script>

<svelte:head><title>BioDataset Scout</title></svelte:head>

<main class="page-shell">
  <aside class="side-panel">
    <div class="brand-mark">
      <span class="helix">⌁</span>
      <div><strong>BioDataset Scout</strong><small>NCBI dataset planner</small></div>
    </div>

    <section class="input-stack">
      <label for="objective">Research objective</label>
      <textarea id="objective" bind:value={objective}></textarea>

      <div class="two-col">
        <div>
          <label for="domain">Domain</label>
          <select id="domain" bind:value={domain}>{#each domains as d}<option value={d}>{d}</option>{/each}</select>
        </div>
        <div>
          <label for="goal">Output</label>
          <select id="goal" bind:value={outputGoal}>{#each goals as g}<option value={g}>{g}</option>{/each}</select>
        </div>
      </div>

      <div class="two-col">
        <div>
          <label for="id-type">Identifier type</label>
          <select id="id-type" bind:value={identifierType}>{#each idTypes as t}<option value={t}>{t}</option>{/each}</select>
        </div>
        <div>
          <label for="identifier">Identifier</label>
          <input id="identifier" bind:value={identifier} placeholder="9606, GCF_..., BRCA1" />
        </div>
      </div>

      <label for="organism">Organism / taxon context</label>
      <input id="organism" bind:value={organism} placeholder="Homo sapiens" />

      <div class="checks">
        <label><input type="checkbox" bind:checked={includeAnnotation} /> Annotation notes</label>
        <label><input type="checkbox" bind:checked={includeSequences} /> Sequence package plan</label>
        <label><input type="checkbox" bind:checked={preferCli} /> Prefer CLI for large pulls</label>
        <label><input type="checkbox" bind:checked={runLivePreview} /> Run safe live preview</label>
      </div>

      <button class="primary" type="button" onclick={generatePlan} disabled={loading}>{loading ? 'Planning…' : 'Generate dataset plan'}</button>
      {#if error}<p class="error">{error}</p>{/if}
    </section>
  </aside>

  <section class="studio">
    <header class="hero">
      <div>
        <p class="eyebrow">Scientific data acquisition console</p>
        <h2>Plan NCBI genome, gene, virus and taxonomy data pulls without starting with bulk uploads.</h2>
      </div>
      <div class="orbit" aria-hidden="true">
        <svg viewBox="0 0 280 220">
          <ellipse cx="140" cy="110" rx="104" ry="42" />
          <ellipse cx="140" cy="110" rx="42" ry="104" />
          <ellipse cx="140" cy="110" rx="84" ry="84" transform="rotate(42 140 110)" />
          <circle cx="140" cy="110" r="22" />
          <circle cx="226" cy="82" r="8" />
          <circle cx="84" cy="168" r="6" />
        </svg>
      </div>
    </header>

    {#if !result}
      <section class="empty-state">
        <h2>Use official dataset APIs as the catalog.</h2>
        <p>Enter a biological objective and identifier. The app recommends safe metadata or summary endpoints first, then produces implementation artifacts for reproducible acquisition and ingestion.</p>
        <div class="mini-grid">
          <span>Genome reports</span><span>Gene products</span><span>Virus packages</span><span>Taxonomy validation</span><span>BioSample metadata</span><span>DuckDB ingestion</span>
        </div>
      </section>
    {/if}

    {#if result}
      <section class="result-layout">
        <div class="main-column">
          <section class="summary-card">
            <p class="eyebrow">Recommended plan</p>
            <h2>{result.title}</h2>
            <p>{result.summary}</p>
          </section>

          <section class="endpoint-list">
            <h2>Endpoint path</h2>
            {#each result.endpoint_plan as plan, i}
              <article>
                <div class="endpoint-top"><span>{i + 1}</span><strong>{plan.method} {plan.path}</strong></div>
                <p>{plan.reason}</p>
                <small>{plan.safe_default ? 'Safe default / preview-friendly' : 'Bulk action: review before running'}</small>
              </article>
            {/each}
          </section>

          <section class="plan-grid">
            <div>
              <h2>Ingestion plan</h2>
              <ol>{#each result.ingestion_plan as step}<li>{step}</li>{/each}</ol>
            </div>
            <div>
              <h2>Risk controls</h2>
              <ul>{#each result.risk_notes as note}<li>{note}</li>{/each}</ul>
            </div>
          </section>
        </div>

        <aside class="artifact-panel">
          <div class="preview-card">
            <div><strong>Preview</strong><span>{result.preview.attempted ? (result.preview.ok ? 'Completed' : 'Not completed') : 'Skipped'}</span></div>
            <p>{result.preview.note}</p>
            {#if result.preview.sample}<pre>{JSON.stringify(result.preview.sample, null, 2)}</pre>{/if}
          </div>

          <section class="artifacts">
            <div class="artifact-head"><h2>Artifacts</h2><button type="button" onclick={() => copy(artifactLabels[activeArtifact], activeArtifactText)}>{copied === artifactLabels[activeArtifact] ? 'Copied' : 'Copy'}</button></div>
            <div class="tabs">
              {#each Object.keys(artifactLabels) as key}
                <button type="button" class:active={activeArtifact === key} onclick={() => (activeArtifact = key as keyof ScoutResponse['artifacts'])}>{artifactLabels[key as keyof ScoutResponse['artifacts']]}</button>
              {/each}
            </div>
            <pre>{activeArtifactText}</pre>
          </section>
        </aside>
      </section>
    {/if}
  </section>
</main>

<style>
  :global(body){margin:0;background:#eef5f2;color:#10201f;font-family:Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:14px}.page-shell{min-height:100vh;display:grid;grid-template-columns:390px minmax(0,1fr)}.side-panel{background:#10201f;color:#f6fff9;padding:24px;display:flex;flex-direction:column;gap:24px}.brand-mark{display:flex;align-items:center;gap:12px}.helix{width:38px;height:38px;display:grid;place-items:center;background:#bfe9d7;color:#10201f;border-radius:14px;font-size:24px}.brand-mark strong{display:block;font-size:16px}.brand-mark small{display:block;color:#b8c9c3;font-size:12px;margin-top:2px}.input-stack{display:grid;gap:14px}.two-col{display:grid;grid-template-columns:1fr 1fr;gap:10px}label{font-size:12px;color:#b8c9c3;display:block;margin-bottom:7px}input,select,textarea{width:100%;box-sizing:border-box;border:1px solid #29413e;background:#172b29;color:#f6fff9;border-radius:14px;padding:11px 12px;font:inherit}textarea{min-height:124px;resize:vertical;line-height:1.5}.checks{display:grid;gap:8px;border:1px solid #29413e;background:#152725;border-radius:18px;padding:13px}.checks label{display:flex;gap:9px;align-items:center;margin:0;color:#e8f5ef}.checks input{width:auto}.primary{border:0;background:#bfe9d7;color:#10201f;border-radius:999px;padding:12px 15px;font-weight:700;cursor:pointer}.primary:disabled{opacity:.55}.error{background:#401d1d;color:#ffd6d2;border:1px solid #73413f;border-radius:12px;padding:10px}.studio{padding:28px}.hero{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;align-items:center;margin-bottom:22px}.eyebrow{text-transform:uppercase;letter-spacing:.13em;color:#3f7d6d;font-size:11px;margin:0 0 10px}.hero h1{font-size:42px;line-height:1.02;letter-spacing:-.055em;margin:0;max-width:880px}.orbit{background:#dceee7;border:1px solid #c3ddd2;border-radius:32px;display:grid;place-items:center;min-height:220px}.orbit svg{width:250px}.orbit ellipse,.orbit circle{fill:none;stroke:#10201f;stroke-width:2.6}.orbit circle:nth-of-type(1){fill:#bfe9d7}.empty-state,.summary-card,.endpoint-list,.plan-grid>div,.preview-card,.artifacts{background:#fffdf8;border:1px solid #d4e2da;border-radius:28px;padding:20px;box-shadow:0 24px 80px rgba(16,32,31,.06)}.empty-state h2{font-size:24px;letter-spacing:-.03em;margin:0 0 8px}.empty-state p,.summary-card p,.endpoint-list p,.preview-card p,.plan-grid li{color:#526763;line-height:1.55}.mini-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:18px}.mini-grid span{background:#eef5f2;border:1px solid #d4e2da;border-radius:16px;padding:12px;font-size:13px}.result-layout{display:grid;grid-template-columns:minmax(0,1fr) 470px;gap:16px}.main-column{display:grid;gap:16px}.summary-card h2,.endpoint-list h2,.plan-grid h2,.artifact-head h2{margin:0;font-size:18px;letter-spacing:-.025em}.endpoint-list{display:grid;gap:10px}.endpoint-list article{border:1px solid #e0ebe5;border-radius:18px;padding:14px;background:#fbfffc}.endpoint-top{display:flex;gap:10px;align-items:center}.endpoint-top span{width:28px;height:28px;border-radius:50%;background:#10201f;color:#fff;display:grid;place-items:center;font-size:12px}.endpoint-top strong{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px}.endpoint-list small{color:#3f7d6d;font-size:12px}.plan-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}.artifact-panel{display:grid;gap:16px;align-self:start}.preview-card strong{display:block}.preview-card span{font-size:12px;color:#3f7d6d}.preview-card pre,.artifacts pre{max-height:440px;overflow:auto;background:#10201f;color:#eafff3;border-radius:18px;padding:14px;font-size:11px;line-height:1.45}.artifact-head{display:flex;justify-content:space-between;gap:12px;align-items:center}.artifact-head button,.tabs button{border:1px solid #cbded5;background:#f7fbf9;color:#10201f;border-radius:999px;padding:8px 11px;cursor:pointer;font-size:12px}.tabs{display:flex;flex-wrap:wrap;gap:7px;margin:14px 0}.tabs button.active{background:#10201f;color:#fff;border-color:#10201f}ol,ul{padding-left:20px;margin-bottom:0}@media(max-width:1180px){.page-shell{grid-template-columns:1fr}.hero,.result-layout,.plan-grid{grid-template-columns:1fr}.side-panel{position:static}.hero h1{font-size:32px}}
</style>
