'use client';

import { useEffect, useState } from 'react';
import { fetchGoldenSets, createGoldenSet, deleteGoldenSet, GoldenSet } from '@/lib/api';

export default function GoldenSetsPage() {
  const [goldenSets, setGoldenSets] = useState<GoldenSet[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [inputsText, setInputsText] = useState('');
  const [outputsText, setOutputsText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadGoldenSets();
  }, []);

  async function loadGoldenSets() {
    try {
      const data = await fetchGoldenSets();
      setGoldenSets(data);
    } catch (err) {
      setError('Failed to load golden sets');
    }
  }

  const handleCreate = async () => {
    if (!name || !inputsText || !outputsText) return;

    const inputs = inputsText.split('\n').filter((line) => line.trim());
    const outputs = outputsText.split('\n').filter((line) => line.trim());

    if (inputs.length !== outputs.length) {
      setError('Number of inputs must match number of outputs');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const created = await createGoldenSet(name, inputs, outputs);
      setGoldenSets([...goldenSets, created]);
      setShowForm(false);
      setName('');
      setInputsText('');
      setOutputsText('');
    } catch (err) {
      setError('Failed to create golden set');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this golden set?')) return;

    try {
      await deleteGoldenSet(id);
      setGoldenSets(goldenSets.filter((gs) => gs.id !== id));
    } catch (err) {
      setError('Failed to delete golden set');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Golden Sets</h1>
          <p className="text-gray-600">Manage reference input/output pairs for evaluation</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          {showForm ? 'Cancel' : 'New Golden Set'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
          <button onClick={() => setError(null)} className="ml-2 underline">
            Dismiss
          </button>
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-lg border p-6">
          <h2 className="text-lg font-semibold mb-4">Create Golden Set</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., Summarization Test Set"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Inputs (one per line)
                </label>
                <textarea
                  value={inputsText}
                  onChange={(e) => setInputsText(e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 border rounded-lg font-mono text-sm focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter each input on a new line..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Outputs (one per line)
                </label>
                <textarea
                  value={outputsText}
                  onChange={(e) => setOutputsText(e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 border rounded-lg font-mono text-sm focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter each expected output on a new line..."
                />
              </div>
            </div>

            <p className="text-sm text-gray-500">
              Each line in Inputs corresponds to the same line in Expected Outputs.
            </p>

            <button
              onClick={handleCreate}
              disabled={loading || !name || !inputsText || !outputsText}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Golden Set'}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goldenSets.map((gs) => (
          <div key={gs.id} className="bg-white rounded-lg border p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-semibold text-lg">{gs.name}</h3>
              <button
                onClick={() => handleDelete(gs.id)}
                className="text-red-600 hover:text-red-800 text-sm"
              >
                Delete
              </button>
            </div>

            <div className="text-sm text-gray-600 mb-4">
              {gs.inputs.length} example{gs.inputs.length !== 1 ? 's' : ''}
            </div>

            <div className="space-y-3">
              <div>
                <div className="text-xs font-medium text-gray-500 uppercase mb-1">
                  Sample Inputs
                </div>
                <ul className="text-sm space-y-1">
                  {gs.inputs.slice(0, 3).map((input, i) => (
                    <li key={i} className="truncate text-gray-700">
                      {i + 1}. {input}
                    </li>
                  ))}
                  {gs.inputs.length > 3 && (
                    <li className="text-gray-500">...and {gs.inputs.length - 3} more</li>
                  )}
                </ul>
              </div>

              <div>
                <div className="text-xs font-medium text-gray-500 uppercase mb-1">
                  Sample Outputs
                </div>
                <ul className="text-sm space-y-1">
                  {gs.expected_outputs.slice(0, 3).map((output, i) => (
                    <li key={i} className="truncate text-gray-700">
                      {i + 1}. {output}
                    </li>
                  ))}
                  {gs.expected_outputs.length > 3 && (
                    <li className="text-gray-500">
                      ...and {gs.expected_outputs.length - 3} more
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <div className="mt-4 text-xs text-gray-400">
              Created {new Date(gs.created_at).toLocaleDateString()}
            </div>
          </div>
        ))}

        {goldenSets.length === 0 && !showForm && (
          <div className="col-span-full bg-gray-50 border border-dashed border-gray-300 rounded-lg p-8 text-center">
            <p className="text-gray-500 mb-4">No golden sets yet</p>
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Create Your First Golden Set
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
