'use client';

import { useEffect, useState } from 'react';
import {
  fetchPrompts,
  fetchGoldenSets,
  runEvaluation,
  fetchEvalHistory,
  Prompt,
  GoldenSet,
  EvalResult,
} from '@/lib/api';

export default function EvalPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [goldenSets, setGoldenSets] = useState<GoldenSet[]>([]);
  const [selectedPromptId, setSelectedPromptId] = useState<number | null>(null);
  const [selectedGoldenSetId, setSelectedGoldenSetId] = useState<number | null>(null);
  const [evalHistory, setEvalHistory] = useState<EvalResult[]>([]);
  const [currentEval, setCurrentEval] = useState<any>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [promptsData, goldenSetsData] = await Promise.all([
          fetchPrompts(),
          fetchGoldenSets(),
        ]);
        setPrompts(promptsData);
        setGoldenSets(goldenSetsData);
      } catch (err) {
        setError('Failed to load data');
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    if (selectedPromptId) {
      fetchEvalHistory(selectedPromptId)
        .then(setEvalHistory)
        .catch(() => setEvalHistory([]));
    }
  }, [selectedPromptId]);

  const handleRunEval = async () => {
    if (!selectedPromptId || !selectedGoldenSetId) return;

    setRunning(true);
    setError(null);
    try {
      const result = await runEvaluation(selectedPromptId, selectedGoldenSetId);
      setCurrentEval(result);
      // Refresh history
      const history = await fetchEvalHistory(selectedPromptId);
      setEvalHistory(history);
    } catch (err) {
      setError('Failed to run evaluation');
    } finally {
      setRunning(false);
    }
  };

  const getScoreColor = (score: number, inverse = false) => {
    if (inverse) {
      if (score <= 20) return 'text-green-600';
      if (score <= 50) return 'text-yellow-600';
      return 'text-red-600';
    }
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Eval Harness</h1>
        <p className="text-gray-600">Test prompts against golden sets with LLM-as-judge</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuration */}
        <div className="bg-white rounded-lg border p-6">
          <h2 className="text-lg font-semibold mb-4">Run Evaluation</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Prompt
              </label>
              <select
                value={selectedPromptId || ''}
                onChange={(e) => setSelectedPromptId(Number(e.target.value) || null)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Choose a prompt...</option>
                {prompts.map((prompt) => (
                  <option key={prompt.id} value={prompt.id}>
                    {prompt.name} (v{prompt.version})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Golden Set
              </label>
              <select
                value={selectedGoldenSetId || ''}
                onChange={(e) => setSelectedGoldenSetId(Number(e.target.value) || null)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Choose a golden set...</option>
                {goldenSets.map((gs) => (
                  <option key={gs.id} value={gs.id}>
                    {gs.name} ({gs.inputs.length} examples)
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleRunEval}
              disabled={running || !selectedPromptId || !selectedGoldenSetId}
              className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {running ? 'Running Evaluation...' : 'Run Evaluation'}
            </button>
          </div>

          {prompts.length === 0 && (
            <p className="text-gray-500 text-sm mt-4">
              No prompts available. Create one in the Prompts section.
            </p>
          )}
          {goldenSets.length === 0 && (
            <p className="text-gray-500 text-sm mt-4">
              No golden sets available. Create one in the Golden Sets section.
            </p>
          )}
        </div>

        {/* Current Evaluation Results */}
        {currentEval && (
          <div className="bg-white rounded-lg border p-6">
            <h2 className="text-lg font-semibold mb-4">Evaluation Results</h2>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <div className={`text-3xl font-bold ${getScoreColor(currentEval.aggregate.format_compliance)}`}>
                  {currentEval.aggregate.format_compliance}%
                </div>
                <div className="text-sm text-gray-600">Format Compliance</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <div className={`text-3xl font-bold ${getScoreColor(currentEval.aggregate.task_accuracy)}`}>
                  {currentEval.aggregate.task_accuracy}%
                </div>
                <div className="text-sm text-gray-600">Task Accuracy</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <div className={`text-3xl font-bold ${getScoreColor(currentEval.aggregate.hallucination_score, true)}`}>
                  {currentEval.aggregate.hallucination_score}
                </div>
                <div className="text-sm text-gray-600">Hallucination Score</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-gray-700">
                  {currentEval.aggregate.total_tokens}
                </div>
                <div className="text-sm text-gray-600">Total Tokens</div>
              </div>
            </div>

            <div className="text-sm text-gray-600">
              Average Latency: {currentEval.aggregate.avg_latency_ms}ms
            </div>
          </div>
        )}
      </div>

      {/* Individual Results */}
      {currentEval && currentEval.individual_results && (
        <div className="bg-white rounded-lg border p-6">
          <h2 className="text-lg font-semibold mb-4">Individual Results</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left">#</th>
                  <th className="px-4 py-2 text-left">Input</th>
                  <th className="px-4 py-2 text-left">Expected</th>
                  <th className="px-4 py-2 text-left">Actual</th>
                  <th className="px-4 py-2 text-center">Format</th>
                  <th className="px-4 py-2 text-center">Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {currentEval.individual_results.map((result: any, i: number) => (
                  <tr key={i} className="border-t">
                    <td className="px-4 py-2">{i + 1}</td>
                    <td className="px-4 py-2 max-w-xs truncate">{result.input}</td>
                    <td className="px-4 py-2 max-w-xs truncate">{result.expected}</td>
                    <td className="px-4 py-2 max-w-xs truncate">{result.actual}</td>
                    <td className={`px-4 py-2 text-center ${getScoreColor(result.metrics.format_compliance)}`}>
                      {result.metrics.format_compliance}%
                    </td>
                    <td className={`px-4 py-2 text-center ${getScoreColor(result.metrics.task_accuracy)}`}>
                      {result.metrics.task_accuracy}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* History */}
      {evalHistory.length > 0 && (
        <div className="bg-white rounded-lg border p-6">
          <h2 className="text-lg font-semibold mb-4">Evaluation History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left">Date</th>
                  <th className="px-4 py-2 text-center">Format</th>
                  <th className="px-4 py-2 text-center">Accuracy</th>
                  <th className="px-4 py-2 text-center">Hallucination</th>
                  <th className="px-4 py-2 text-center">Tokens</th>
                  <th className="px-4 py-2 text-center">Latency</th>
                </tr>
              </thead>
              <tbody>
                {evalHistory.map((eval_) => (
                  <tr key={eval_.id} className="border-t">
                    <td className="px-4 py-2">
                      {new Date(eval_.created_at).toLocaleString()}
                    </td>
                    <td className={`px-4 py-2 text-center ${getScoreColor(eval_.format_compliance)}`}>
                      {eval_.format_compliance}%
                    </td>
                    <td className={`px-4 py-2 text-center ${getScoreColor(eval_.task_accuracy)}`}>
                      {eval_.task_accuracy}%
                    </td>
                    <td className={`px-4 py-2 text-center ${getScoreColor(eval_.hallucination_score, true)}`}>
                      {eval_.hallucination_score}
                    </td>
                    <td className="px-4 py-2 text-center">{eval_.cost_tokens}</td>
                    <td className="px-4 py-2 text-center">{eval_.latency_ms}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
