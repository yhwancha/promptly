'use client';

import { Alert, acknowledgeAlert } from '@/lib/api';

interface AlertBannerProps {
  alerts: Alert[];
  onAcknowledge?: (alertId: number) => void;
}

function getSeverityStyles(severity: string): string {
  switch (severity) {
    case 'critical':
      return 'bg-red-50 border-red-400 text-red-800';
    case 'warning':
      return 'bg-yellow-50 border-yellow-400 text-yellow-800';
    default:
      return 'bg-blue-50 border-blue-400 text-blue-800';
  }
}

export default function AlertBanner({ alerts, onAcknowledge }: AlertBannerProps) {
  if (!alerts || alerts.length === 0) {
    return null;
  }

  const handleAcknowledge = async (alertId: number) => {
    try {
      await acknowledgeAlert(alertId);
      onAcknowledge?.(alertId);
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`flex items-center justify-between rounded-lg border-l-4 p-4 ${getSeverityStyles(alert.severity)}`}
        >
          <div>
            <span className="font-medium capitalize">{alert.alert_type.replace('_', ' ')}</span>
            <span className="mx-2">-</span>
            <span>{alert.message}</span>
          </div>
          <button
            onClick={() => handleAcknowledge(alert.id)}
            className="text-sm underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      ))}
    </div>
  );
}
