
// Health metric ranges and evaluation functions

export interface HealthMetric {
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  trend?: 'up' | 'down' | 'stable';
}

export interface VitalSigns {
  heartRate: HealthMetric;
  bloodPressure: {
    systolic: HealthMetric;
    diastolic: HealthMetric;
  };
  temperature: HealthMetric;
  oxygenSaturation: HealthMetric;
  respiratoryRate: HealthMetric;
  timestamp: Date;
}

// Evaluate heart rate status
export function evaluateHeartRate(value: number): 'normal' | 'warning' | 'critical' {
  if (value < 50) return 'critical';
  if (value < 60) return 'warning';
  if (value > 100) return 'warning';
  if (value > 120) return 'critical';
  return 'normal';
}

// Evaluate blood pressure status
export function evaluateBloodPressure(systolic: number, diastolic: number): 'normal' | 'warning' | 'critical' {
  if (systolic > 180 || diastolic > 120) return 'critical';
  if (systolic > 140 || diastolic > 90) return 'warning';
  if (systolic < 90 || diastolic < 60) return 'warning';
  return 'normal';
}

// Evaluate temperature status
export function evaluateTemperature(value: number): 'normal' | 'warning' | 'critical' {
  if (value > 39 || value < 35) return 'critical';
  if (value > 38 || value < 36) return 'warning';
  return 'normal';
}

// Evaluate oxygen saturation status
export function evaluateOxygenSaturation(value: number): 'normal' | 'warning' | 'critical' {
  if (value < 90) return 'critical';
  if (value < 95) return 'warning';
  return 'normal';
}

// Evaluate respiratory rate status
export function evaluateRespiratoryRate(value: number): 'normal' | 'warning' | 'critical' {
  if (value < 8 || value > 30) return 'critical';
  if (value < 12 || value > 25) return 'warning';
  return 'normal';
}

// Generate status message based on vitals
export function generateStatusMessage(vitals: VitalSigns): string {
  const criticalMetrics = Object.entries(vitals)
    .filter(([key, value]) => {
      if (key === 'bloodPressure') {
        return value.systolic.status === 'critical' || value.diastolic.status === 'critical';
      }
      if (key === 'timestamp') return false;
      return (value as HealthMetric).status === 'critical';
    })
    .map(([key]) => {
      switch(key) {
        case 'heartRate': return 'heart rate';
        case 'bloodPressure': return 'blood pressure';
        case 'temperature': return 'temperature';
        case 'oxygenSaturation': return 'oxygen saturation';
        case 'respiratoryRate': return 'respiratory rate';
        default: return key;
      }
    });

  if (criticalMetrics.length > 0) {
    return `Critical: Abnormal ${criticalMetrics.join(', ')} detected`;
  }

  const warningMetrics = Object.entries(vitals)
    .filter(([key, value]) => {
      if (key === 'bloodPressure') {
        return value.systolic.status === 'warning' || value.diastolic.status === 'warning';
      }
      if (key === 'timestamp') return false;
      return (value as HealthMetric).status === 'warning';
    })
    .map(([key]) => {
      switch(key) {
        case 'heartRate': return 'heart rate';
        case 'bloodPressure': return 'blood pressure';
        case 'temperature': return 'temperature';
        case 'oxygenSaturation': return 'oxygen saturation';
        case 'respiratoryRate': return 'respiratory rate';
        default: return key;
      }
    });

  if (warningMetrics.length > 0) {
    return `Warning: Monitor ${warningMetrics.join(', ')}`;
  }

  return 'All vitals within normal range';
}

// Calculate trend compared to previous reading
export function calculateTrend(current: number, previous: number | null): 'up' | 'down' | 'stable' {
  if (!previous) return 'stable';
  const diff = current - previous;
  if (Math.abs(diff) < 0.01) return 'stable';
  return diff > 0 ? 'up' : 'down';
}

// Format a value with its unit
export function formatMetric(value: number, unit: string): string {
  return `${value}${unit}`;
}

// Get status color class for vital sign
export function getStatusColorClass(status: 'normal' | 'warning' | 'critical'): string {
  switch (status) {
    case 'critical':
      return 'text-health-critical';
    case 'warning':
      return 'text-health-warning';
    case 'normal':
      return 'text-health-normal';
    default:
      return '';
  }
}
