'use client';

interface DiffViewerProps {
  original: string;
  improved: string;
  rationale: string[];
}

export default function DiffViewer({ original, improved, rationale }: DiffViewerProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h4 className="font-medium text-gray-700 mb-2">Original</h4>
          <pre className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm whitespace-pre-wrap overflow-auto max-h-64">
            {original}
          </pre>
        </div>
        <div>
          <h4 className="font-medium text-gray-700 mb-2">Improved</h4>
          <pre className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm whitespace-pre-wrap overflow-auto max-h-64">
            {improved}
          </pre>
        </div>
      </div>

      {rationale.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-800 mb-2">Changes Made</h4>
          <ul className="list-disc list-inside space-y-1 text-sm text-blue-700">
            {rationale.map((reason, i) => (
              <li key={i}>{reason}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
