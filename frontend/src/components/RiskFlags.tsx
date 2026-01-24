'use client';

import { RiskFlag } from '@/lib/api';

interface RiskFlagsProps {
  flags: RiskFlag[];
}

function getSeverityStyles(category: string): string {
  switch (category) {
    case 'critical':
      return 'bg-red-100 text-red-800 border-red-300';
    case 'warning':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'info':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
}

function getSeverityIcon(category: string): string {
  switch (category) {
    case 'critical':
      return '!';
    case 'warning':
      return '!';
    case 'info':
      return 'i';
    default:
      return '?';
  }
}

export default function RiskFlags({ flags }: RiskFlagsProps) {
  if (!flags || flags.length === 0) {
    return (
      <div className="text-green-600 bg-green-50 border border-green-200 rounded-lg p-4">
        No risk flags detected
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {flags.map((flag, i) => (
        <div
          key={i}
          className={`flex items-start gap-3 rounded-lg border p-3 ${getSeverityStyles(flag.category)}`}
        >
          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-current bg-opacity-20 flex items-center justify-center text-xs font-bold">
            {getSeverityIcon(flag.category)}
          </span>
          <div>
            <div className="font-medium capitalize">{flag.type}</div>
            <div className="text-sm opacity-80">{flag.message}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
