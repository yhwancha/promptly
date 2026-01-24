const API_BASE = 'http://localhost:8000/api';

export interface Prompt {
  id: number;
  name: string;
  content: string;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface RiskFlag {
  category: string;
  type: string;
  message: string;
  location: string | null;
}

export interface Finding {
  criterion: string;
  score: number;
  details: string[];
}

export interface ScoreResult {
  clarity: number;
  safety: number;
  structure: number;
  evaluability: number;
  overall: number;
  findings: Finding[];
  risk_flags: RiskFlag[];
}

export interface RewriteResult {
  improved_prompt: string;
  diff: {
    original: string;
    improved: string;
    changes: { type: string; line: number; content: string }[];
  };
  rationale: string[];
}

export interface GoldenSet {
  id: number;
  name: string;
  inputs: string[];
  expected_outputs: string[];
  created_at: string;
}

export interface EvalResult {
  id: number;
  prompt_id: number;
  golden_set_id: number;
  format_compliance: number;
  task_accuracy: number;
  hallucination_score: number;
  cost_tokens: number;
  latency_ms: number;
  created_at: string;
}

export interface Alert {
  id: number;
  prompt_id: number;
  alert_type: string;
  message: string;
  severity: string;
  acknowledged: boolean;
  created_at: string;
}

export interface TrendPoint {
  date: string;
  overall: number;
  clarity: number;
  safety: number;
  structure: number;
  evaluability: number;
}

export interface MetricsResult {
  prompt_id: number;
  trends: TrendPoint[];
  score_change: number;
  alert_count: number;
}

// Prompts API
export async function fetchPrompts(): Promise<Prompt[]> {
  const res = await fetch(`${API_BASE}/prompts`);
  if (!res.ok) throw new Error('Failed to fetch prompts');
  return res.json();
}

export async function fetchPrompt(id: number): Promise<Prompt> {
  const res = await fetch(`${API_BASE}/prompts/${id}`);
  if (!res.ok) throw new Error('Failed to fetch prompt');
  return res.json();
}

export async function createPrompt(name: string, content: string): Promise<Prompt> {
  const res = await fetch(`${API_BASE}/prompts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, content }),
  });
  if (!res.ok) throw new Error('Failed to create prompt');
  return res.json();
}

export async function updatePrompt(id: number, name?: string, content?: string): Promise<Prompt> {
  const res = await fetch(`${API_BASE}/prompts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, content }),
  });
  if (!res.ok) throw new Error('Failed to update prompt');
  return res.json();
}

export async function deletePrompt(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/prompts/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete prompt');
}

// Scoring API
export async function scorePrompt(content: string, promptId?: number): Promise<ScoreResult> {
  const url = promptId ? `${API_BASE}/score?prompt_id=${promptId}` : `${API_BASE}/score`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt_content: content }),
  });
  if (!res.ok) throw new Error('Failed to score prompt');
  return res.json();
}

export async function rewritePrompt(content: string): Promise<RewriteResult> {
  const res = await fetch(`${API_BASE}/rewrite`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt_content: content }),
  });
  if (!res.ok) throw new Error('Failed to rewrite prompt');
  return res.json();
}

// Golden Sets API
export async function fetchGoldenSets(): Promise<GoldenSet[]> {
  const res = await fetch(`${API_BASE}/golden-sets`);
  if (!res.ok) throw new Error('Failed to fetch golden sets');
  return res.json();
}

export async function createGoldenSet(
  name: string,
  inputs: string[],
  expected_outputs: string[]
): Promise<GoldenSet> {
  const res = await fetch(`${API_BASE}/golden-sets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, inputs, expected_outputs }),
  });
  if (!res.ok) throw new Error('Failed to create golden set');
  return res.json();
}

export async function deleteGoldenSet(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/golden-sets/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete golden set');
}

// Eval API
export async function runEvaluation(promptId: number, goldenSetId: number): Promise<any> {
  const res = await fetch(`${API_BASE}/eval`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt_id: promptId, golden_set_id: goldenSetId }),
  });
  if (!res.ok) throw new Error('Failed to run evaluation');
  return res.json();
}

export async function fetchEvalHistory(promptId: number): Promise<EvalResult[]> {
  const res = await fetch(`${API_BASE}/eval/history/${promptId}`);
  if (!res.ok) throw new Error('Failed to fetch eval history');
  return res.json();
}

// Metrics & Alerts API
export async function fetchMetrics(promptId: number, days?: number): Promise<MetricsResult> {
  const url = days ? `${API_BASE}/metrics/${promptId}?days=${days}` : `${API_BASE}/metrics/${promptId}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch metrics');
  return res.json();
}

export async function fetchAlerts(promptId?: number): Promise<Alert[]> {
  const url = promptId ? `${API_BASE}/alerts?prompt_id=${promptId}` : `${API_BASE}/alerts`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch alerts');
  return res.json();
}

export async function acknowledgeAlert(alertId: number): Promise<Alert> {
  const res = await fetch(`${API_BASE}/alerts/${alertId}/acknowledge`, { method: 'PUT' });
  if (!res.ok) throw new Error('Failed to acknowledge alert');
  return res.json();
}
