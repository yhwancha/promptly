'use client';

import { useEffect, useState } from 'react';
import {
  fetchPrompts,
  createPrompt,
  updatePrompt,
  deletePrompt,
  scorePrompt,
  rewritePrompt,
  Prompt,
  ScoreResult,
  RewriteResult,
} from '@/lib/api';
import ScoreCard from '@/components/ScoreCard';
import RiskFlags from '@/components/RiskFlags';
import DiffViewer from '@/components/DiffViewer';

export default function PromptsPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [promptName, setPromptName] = useState('');
  const [promptContent, setPromptContent] = useState('');
  const [scoreResult, setScoreResult] = useState<ScoreResult | null>(null);
  const [rewriteResult, setRewriteResult] = useState<RewriteResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [rewriting, setRewriting] = useState(false);

  useEffect(() => {
    loadPrompts();
  }, []);

  async function loadPrompts() {
    try {
      const data = await fetchPrompts();
      setPrompts(data);
    } catch (err) {
      console.error('Failed to load prompts:', err);
    }
  }

  const handleSelectPrompt = (prompt: Prompt) => {
    setSelectedPrompt(prompt);
    setPromptName(prompt.name);
    setPromptContent(prompt.content);
    setScoreResult(null);
    setRewriteResult(null);
  };

  const handleNewPrompt = () => {
    setSelectedPrompt(null);
    setPromptName('');
    setPromptContent('');
    setScoreResult(null);
    setRewriteResult(null);
  };

  const handleSave = async () => {
    if (!promptName || !promptContent) return;

    setLoading(true);
    try {
      if (selectedPrompt) {
        const updated = await updatePrompt(selectedPrompt.id, promptName, promptContent);
        setPrompts(prompts.map((p) => (p.id === updated.id ? updated : p)));
        setSelectedPrompt(updated);
      } else {
        const created = await createPrompt(promptName, promptContent);
        setPrompts([...prompts, created]);
        setSelectedPrompt(created);
      }
    } catch (err) {
      console.error('Failed to save prompt:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedPrompt) return;

    if (!confirm('Are you sure you want to delete this prompt?')) return;

    try {
      await deletePrompt(selectedPrompt.id);
      setPrompts(prompts.filter((p) => p.id !== selectedPrompt.id));
      handleNewPrompt();
    } catch (err) {
      console.error('Failed to delete prompt:', err);
    }
  };

  const handleScore = async () => {
    if (!promptContent) return;

    setScoring(true);
    setRewriteResult(null);
    try {
      const result = await scorePrompt(promptContent, selectedPrompt?.id);
      setScoreResult(result);
    } catch (err) {
      console.error('Failed to score prompt:', err);
    } finally {
      setScoring(false);
    }
  };

  const handleRewrite = async () => {
    if (!promptContent) return;

    setRewriting(true);
    try {
      const result = await rewritePrompt(promptContent);
      setRewriteResult(result);
    } catch (err) {
      console.error('Failed to rewrite prompt:', err);
    } finally {
      setRewriting(false);
    }
  };

  const handleApplyRewrite = () => {
    if (rewriteResult) {
      setPromptContent(rewriteResult.improved_prompt);
      setRewriteResult(null);
      setScoreResult(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Prompt Editor</h1>
          <p className="text-gray-600">Create, edit, and score your prompts</p>
        </div>
        <button
          onClick={handleNewPrompt}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          New Prompt
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Prompt List */}
        <div className="bg-white rounded-lg border p-4">
          <h2 className="font-semibold mb-4">Your Prompts</h2>
          {prompts.length === 0 ? (
            <p className="text-gray-500 text-sm">No prompts yet</p>
          ) : (
            <ul className="space-y-2">
              {prompts.map((prompt) => (
                <li key={prompt.id}>
                  <button
                    onClick={() => handleSelectPrompt(prompt)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                      selectedPrompt?.id === prompt.id
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-medium truncate">{prompt.name}</div>
                    <div className="text-xs text-gray-500">v{prompt.version}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Editor */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-lg border p-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prompt Name
                </label>
                <input
                  type="text"
                  value={promptName}
                  onChange={(e) => setPromptName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="My Awesome Prompt"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prompt Content
                </label>
                <textarea
                  value={promptContent}
                  onChange={(e) => setPromptContent(e.target.value)}
                  rows={10}
                  className="w-full px-3 py-2 border rounded-lg font-mono text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Enter your prompt here..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSave}
                  disabled={loading || !promptName || !promptContent}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Saving...' : selectedPrompt ? 'Update' : 'Save'}
                </button>
                <button
                  onClick={handleScore}
                  disabled={scoring || !promptContent}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {scoring ? 'Scoring...' : 'Score Prompt'}
                </button>
                <button
                  onClick={handleRewrite}
                  disabled={rewriting || !promptContent}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {rewriting ? 'Rewriting...' : 'Suggest Improvements'}
                </button>
                {selectedPrompt && (
                  <button
                    onClick={handleDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Score Results */}
          {scoreResult && (
            <div className="bg-white rounded-lg border p-6">
              <h2 className="text-lg font-semibold mb-4">Score Results</h2>

              <div className="mb-6">
                <div className="text-center">
                  <div className="text-5xl font-bold text-indigo-600 mb-2">
                    {scoreResult.overall}
                  </div>
                  <div className="text-gray-600">Overall Score</div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {scoreResult.findings.map((finding) => (
                  <ScoreCard
                    key={finding.criterion}
                    label={finding.criterion}
                    score={finding.score}
                    details={finding.details}
                  />
                ))}
              </div>

              <div>
                <h3 className="font-semibold mb-3">Risk Flags</h3>
                <RiskFlags flags={scoreResult.risk_flags} />
              </div>
            </div>
          )}

          {/* Rewrite Results */}
          {rewriteResult && (
            <div className="bg-white rounded-lg border p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Suggested Improvements</h2>
                <button
                  onClick={handleApplyRewrite}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Apply Changes
                </button>
              </div>
              <DiffViewer
                original={rewriteResult.diff.original}
                improved={rewriteResult.diff.improved}
                rationale={rewriteResult.rationale}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
