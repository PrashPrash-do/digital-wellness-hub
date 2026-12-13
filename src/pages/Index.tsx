
import React, { useState } from 'react';
import { useHealthData } from '@/hooks/useHealthData';
import HealthMetricCard from '@/components/HealthMetricCard';
import VitalsChart from '@/components/VitalsChart';
import PatientInfo from '@/components/PatientInfo';
import AlertBanner from '@/components/AlertBanner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const Index = () => {
  const { vitals, historicalData, patientInfo } = useHealthData();
  const [activeTab, setActiveTab] = useState('dashboard');

  const exportCsv = () => {
    const rows = ['vital,timestamp,value', ...Object.entries(historicalData).flatMap(([vital, points]) =>
      points.map((pt: { value: number; timestamp: Date }) => `${vital},${pt.timestamp.toISOString()},${pt.value}`))];
    const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: 'vitals.csv' });
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-health-light">
      <div className="container py-8 max-w-6xl">
        <header className="mb-8 text-center sm:text-left">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">IoT Virtual Health Monitor</h1>
          <p className="text-muted-foreground">Real-time vital signs dashboard using simulated data. Not a medical device.</p>
          <button onClick={exportCsv} className="mt-3 rounded-md border bg-white px-4 py-2 text-sm font-medium">Export CSV</button>
        </header>
        
        <Tabs defaultValue="dashboard" className="mb-8" onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="history">Historical Data</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="animate-fade-in">
            <PatientInfo
              id={patientInfo.id}
              name={patientInfo.name}
              monitoringStartTime={patientInfo.monitoringStartTime}
            />
            
            <AlertBanner vitals={vitals} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              <HealthMetricCard 
                title="Heart Rate" 
                metric={vitals.heartRate} 
              />
              
              <div className="flex flex-col gap-4">
                <HealthMetricCard 
                  title="Blood Pressure (Systolic)" 
                  metric={vitals.bloodPressure.systolic} 
                  className="mb-0"
                />
                <HealthMetricCard 
                  title="Blood Pressure (Diastolic)" 
                  metric={vitals.bloodPressure.diastolic} 
                />
              </div>
              
              <HealthMetricCard 
                title="Temperature" 
                metric={vitals.temperature} 
              />
              
              <HealthMetricCard 
                title="Oxygen Saturation" 
                metric={vitals.oxygenSaturation} 
              />
              
              <HealthMetricCard 
                title="Respiratory Rate" 
                metric={vitals.respiratoryRate} 
              />
              
              <div className="hidden md:block lg:hidden">
                {/* Empty div for grid alignment on medium screens */}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <VitalsChart
                title="Heart Rate"
                data={historicalData.heartRate.slice(-60)}
                dataKey="Heart Rate"
                color="#f87171"
                yAxisDomain={[40, 160]}
                unit=" bpm"
              />
              
              <VitalsChart
                title="Blood Oxygen"
                data={historicalData.oxygenSaturation.slice(-60)}
                dataKey="SpO2"
                color="#38bdf8"
                yAxisDomain={[85, 100]}
                unit="%"
              />
            </div>
          </TabsContent>

          <TabsContent value="history" className="animate-fade-in">
            <div className="grid grid-cols-1 gap-6">
              <VitalsChart
                title="Heart Rate - Last 2 Minutes"
                data={historicalData.heartRate}
                dataKey="Heart Rate"
                color="#f87171"
                unit=" bpm"
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <VitalsChart
                  title="Blood Pressure (Systolic)"
                  data={historicalData.systolic}
                  dataKey="Systolic BP"
                  color="#38bdf8"
                  unit=" mmHg"
                />
                
                <VitalsChart
                  title="Blood Pressure (Diastolic)"
                  data={historicalData.diastolic}
                  dataKey="Diastolic BP"
                  color="#2dd4bf"
                  unit=" mmHg"
                />
              </div>
              
              <VitalsChart
                title="Body Temperature"
                data={historicalData.temperature}
                dataKey="Temperature"
                color="#4ade80"
                unit="°C"
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <VitalsChart
                  title="Oxygen Saturation"
                  data={historicalData.oxygenSaturation}
                  dataKey="SpO2"
                  color="#38bdf8"
                  unit="%"
                />
                
                <VitalsChart
                  title="Respiratory Rate"
                  data={historicalData.respiratoryRate}
                  dataKey="Respiratory Rate"
                  color="#a78bfa"
                  unit=" br/min"
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
        
        <footer className="mt-8 text-center text-sm text-muted-foreground">
          <p>IoT Virtual Health Monitor &copy; {new Date().getFullYear()} - Simulated data for demonstration purposes only</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
