'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchPrompts, fetchAlerts, fetchMetrics, Prompt, Alert, MetricsResult } from '@/lib/api';
import AlertBanner from '@/components/AlertBanner';
import TrendChart from '@/components/TrendChart';

export default function Dashboard() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedPromptMetrics, setSelectedPromptMetrics] = useState<MetricsResult | null>(null);
  const [selectedPromptId, setSelectedPromptId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [promptsData, alertsData] = await Promise.all([
          fetchPrompts(),
          fetchAlerts(),
        ]);
        setPrompts(promptsData);
        setAlerts(alertsData);

        if (promptsData.length > 0) {
          setSelectedPromptId(promptsData[0].id);
          const metrics = await fetchMetrics(promptsData[0].id);
          setSelectedPromptMetrics(metrics);
        }
      } catch (err) {
        setError('Failed to load data. Make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSelectPrompt = async (promptId: number) => {
    setSelectedPromptId(promptId);
    try {
      const metrics = await fetchMetrics(promptId);
      setSelectedPromptMetrics(metrics);
    } catch {
      setSelectedPromptMetrics(null);
    }
  };

  const handleAlertDismiss = (alertId: number) => {
    setAlerts(alerts.filter((a) => a.id !== alertId));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Monitor your prompt quality scores and alerts</p>
      </div>

      <AlertBanner alerts={alerts} onAcknowledge={handleAlertDismiss} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border p-6">
          <div className="text-3xl font-bold text-indigo-600">{prompts.length}</div>
          <div className="text-gray-600">Total Prompts</div>
        </div>
        <div className="bg-white rounded-lg border p-6">
          <div className="text-3xl font-bold text-red-600">{alerts.length}</div>
          <div className="text-gray-600">Active Alerts</div>
        </div>
        <div className="bg-white rounded-lg border p-6">
          <div className={`text-3xl font-bold ${selectedPromptMetrics?.score_change && selectedPromptMetrics.score_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {selectedPromptMetrics?.score_change !== undefined
              ? `${selectedPromptMetrics.score_change >= 0 ? '+' : ''}${selectedPromptMetrics.score_change}`
              : '--'}
          </div>
          <div className="text-gray-600">Score Change (30d)</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border p-6">
            <h2 className="text-lg font-semibold mb-4">Score Trends</h2>
            {selectedPromptMetrics ? (
              <TrendChart data={selectedPromptMetrics.trends} />
            ) : (
              <div className="text-gray-500 text-center py-8">
                Select a prompt to view trends
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <h2 className="text-lg font-semibold mb-4">Prompts</h2>
          {prompts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No prompts yet</p>
              <Link
                href="/prompts"
                className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Create First Prompt
              </Link>
            </div>
          ) : (
            <ul className="space-y-2">
              {prompts.map((prompt) => (
                <li key={prompt.id}>
                  <button
                    onClick={() => handleSelectPrompt(prompt.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg ${
                      selectedPromptId === prompt.id
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-medium">{prompt.name}</div>
                    <div className="text-sm text-gray-500">v{prompt.version}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
