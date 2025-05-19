
import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  VitalSigns, 
  evaluateHeartRate, 
  evaluateBloodPressure, 
  evaluateTemperature,
  evaluateOxygenSaturation,
  evaluateRespiratoryRate,
  calculateTrend
} from '../utils/healthUtils';

const INITIAL_VITALS: VitalSigns = {
  heartRate: { value: 72, unit: ' bpm', status: 'normal', trend: 'stable' },
  bloodPressure: {
    systolic: { value: 120, unit: ' mmHg', status: 'normal', trend: 'stable' },
    diastolic: { value: 80, unit: ' mmHg', status: 'normal', trend: 'stable' }
  },
  temperature: { value: 36.8, unit: '°C', status: 'normal', trend: 'stable' },
  oxygenSaturation: { value: 98, unit: '%', status: 'normal', trend: 'stable' },
  respiratoryRate: { value: 14, unit: ' br/min', status: 'normal', trend: 'stable' },
  timestamp: new Date()
};

// Adds random variation to a value within a specified range
const addVariation = (value: number, variance: number, min?: number, max?: number): number => {
  const change = (Math.random() * 2 - 1) * variance;
  let newValue = value + change;
  
  if (min !== undefined && newValue < min) newValue = min;
  if (max !== undefined && newValue > max) newValue = max;
  
  return Number(newValue.toFixed(1));
};

export interface HistoricalData {
  heartRate: Array<{value: number, timestamp: Date}>;
  systolic: Array<{value: number, timestamp: Date}>;
  diastolic: Array<{value: number, timestamp: Date}>;
  temperature: Array<{value: number, timestamp: Date}>;
  oxygenSaturation: Array<{value: number, timestamp: Date}>;
  respiratoryRate: Array<{value: number, timestamp: Date}>;
}

// Maximum number of historical data points to store
const MAX_HISTORY_LENGTH = 120; // 2 minutes at 1 reading per second

export function useHealthData() {
  const [vitals, setVitals] = useState<VitalSigns>(INITIAL_VITALS);
  const [historicalData, setHistoricalData] = useState<HistoricalData>({
    heartRate: [],
    systolic: [],
    diastolic: [],
    temperature: [],
    oxygenSaturation: [],
    respiratoryRate: []
  });
  const previousVitals = useRef<VitalSigns | null>(null);
  const [patientId] = useState('P-12345');
  const [patientName] = useState('John Doe');
  const [monitoringStartTime] = useState(new Date());

  // Function to update vitals with simulated IoT data
  const updateVitals = useCallback(() => {
    setVitals(prevVitals => {
      // Save previous readings for trend calculation
      previousVitals.current = prevVitals;
      
      // Simulate new readings with reasonable variations
      const newHeartRate = addVariation(prevVitals.heartRate.value, 2, 40, 170);
      const newSystolic = addVariation(prevVitals.bloodPressure.systolic.value, 2, 80, 190);
      const newDiastolic = addVariation(prevVitals.bloodPressure.diastolic.value, 1, 50, 120);
      const newTemperature = addVariation(prevVitals.temperature.value, 0.1, 35, 40);
      const newOxygenSaturation = addVariation(prevVitals.oxygenSaturation.value, 0.5, 88, 100);
      const newRespiratoryRate = addVariation(prevVitals.respiratoryRate.value, 0.5, 6, 30);
      
      // Calculate trends and statuses
      const newVitals: VitalSigns = {
        heartRate: {
          value: newHeartRate,
          unit: ' bpm',
          status: evaluateHeartRate(newHeartRate),
          trend: calculateTrend(newHeartRate, prevVitals.heartRate.value)
        },
        bloodPressure: {
          systolic: {
            value: newSystolic,
            unit: ' mmHg',
            status: evaluateBloodPressure(newSystolic, newDiastolic),
            trend: calculateTrend(newSystolic, prevVitals.bloodPressure.systolic.value)
          },
          diastolic: {
            value: newDiastolic,
            unit: ' mmHg',
            status: evaluateBloodPressure(newSystolic, newDiastolic),
            trend: calculateTrend(newDiastolic, prevVitals.bloodPressure.diastolic.value)
          }
        },
        temperature: {
          value: newTemperature,
          unit: '°C',
          status: evaluateTemperature(newTemperature),
          trend: calculateTrend(newTemperature, prevVitals.temperature.value)
        },
        oxygenSaturation: {
          value: newOxygenSaturation,
          unit: '%',
          status: evaluateOxygenSaturation(newOxygenSaturation),
          trend: calculateTrend(newOxygenSaturation, prevVitals.oxygenSaturation.value)
        },
        respiratoryRate: {
          value: newRespiratoryRate,
          unit: ' br/min',
          status: evaluateRespiratoryRate(newRespiratoryRate),
          trend: calculateTrend(newRespiratoryRate, prevVitals.respiratoryRate.value)
        },
        timestamp: new Date()
      };
      
      // Update historical data
      setHistoricalData(prevHistory => {
        const timestamp = new Date();
        const newHistory = { ...prevHistory };
        
        // Add new data points
        newHistory.heartRate = [...newHistory.heartRate, { value: newHeartRate, timestamp }];
        newHistory.systolic = [...newHistory.systolic, { value: newSystolic, timestamp }];
        newHistory.diastolic = [...newHistory.diastolic, { value: newDiastolic, timestamp }];
        newHistory.temperature = [...newHistory.temperature, { value: newTemperature, timestamp }];
        newHistory.oxygenSaturation = [...newHistory.oxygenSaturation, { value: newOxygenSaturation, timestamp }];
        newHistory.respiratoryRate = [...newHistory.respiratoryRate, { value: newRespiratoryRate, timestamp }];
        
        // Trim arrays if they get too long
        Object.keys(newHistory).forEach(key => {
          const typedKey = key as keyof HistoricalData;
          if (newHistory[typedKey].length > MAX_HISTORY_LENGTH) {
            newHistory[typedKey] = newHistory[typedKey].slice(-MAX_HISTORY_LENGTH);
          }
        });
        
        return newHistory;
      });
      
      return newVitals;
    });
  }, []);

  // Simulate real-time IoT data updates
  useEffect(() => {
    const interval = setInterval(updateVitals, 1000); // Update every second
    return () => clearInterval(interval);
  }, [updateVitals]);

  return {
    vitals,
    historicalData,
    patientInfo: {
      id: patientId,
      name: patientName,
      monitoringStartTime
    }
  };
}
