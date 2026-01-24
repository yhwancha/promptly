'use client';

interface ScoreCardProps {
  label: string;
  score: number;
  details?: string[];
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
  if (score >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
  return 'text-red-600 bg-red-50 border-red-200';
}

function getProgressColor(score: number): string {
  if (score >= 80) return 'bg-green-500';
  if (score >= 60) return 'bg-yellow-500';
  return 'bg-red-500';
}

export default function ScoreCard({ label, score, details }: ScoreCardProps) {
  return (
    <div className={`rounded-lg border p-4 ${getScoreColor(score)}`}>
      <div className="flex justify-between items-center mb-2">
        <span className="font-medium capitalize">{label}</span>
        <span className="text-2xl font-bold">{score}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
        <div
          className={`h-2 rounded-full ${getProgressColor(score)}`}
          style={{ width: `${score}%` }}
        />
      </div>
      {details && details.length > 0 && (
        <ul className="text-sm space-y-1">
          {details.map((detail, i) => (
            <li key={i} className="opacity-80">
              {detail}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
