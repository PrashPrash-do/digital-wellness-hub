
import React from 'react';
import { VitalSigns, generateStatusMessage } from '@/utils/healthUtils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface AlertBannerProps {
  vitals: VitalSigns;
}

const AlertBanner: React.FC<AlertBannerProps> = ({ vitals }) => {
  // Check if any vitals are critical or warning
  const hasCritical = Object.entries(vitals).some(([key, value]) => {
    if (key === 'bloodPressure') {
      return value.systolic.status === 'critical' || value.diastolic.status === 'critical';
    }
    if (key === 'timestamp') return false;
    return (value as any).status === 'critical';
  });

  const hasWarning = Object.entries(vitals).some(([key, value]) => {
    if (key === 'bloodPressure') {
      return value.systolic.status === 'warning' || value.diastolic.status === 'warning';
    }
    if (key === 'timestamp') return false;
    return (value as any).status === 'warning';
  });

  // If no alerts, don't render anything
  if (!hasCritical && !hasWarning) return null;

  // Generate message
  const message = generateStatusMessage(vitals);

  return (
    <Alert 
      className={`mb-4 animate-pulse-soft ${
        hasCritical ? 'bg-red-50 border-health-critical' : 
        'bg-amber-50 border-health-warning'
      }`}
    >
      <AlertTitle className={`${
        hasCritical ? 'text-health-critical' : 'text-health-warning'
      }`}>
        {hasCritical ? 'Critical Alert' : 'Warning'}
      </AlertTitle>
      <AlertDescription>
        {message}
      </AlertDescription>
    </Alert>
  );
};

export default AlertBanner;
