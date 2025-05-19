
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface PatientInfoProps {
  id: string;
  name: string;
  monitoringStartTime: Date;
}

const PatientInfo: React.FC<PatientInfoProps> = ({ id, name, monitoringStartTime }) => {
  // Function to calculate monitoring duration
  const getMonitoringDuration = () => {
    const now = new Date();
    const diffMs = now.getTime() - monitoringStartTime.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMin / 60);
    
    if (diffHr > 0) {
      return `${diffHr}h ${diffMin % 60}m`;
    } else {
      return `${diffMin}m`;
    }
  };

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div className="mb-2 sm:mb-0">
            <div className="text-xl font-semibold">{name}</div>
            <div className="text-sm text-muted-foreground">Patient ID: {id}</div>
          </div>
          <div className="flex flex-col items-end text-sm">
            <div>Monitoring started: {monitoringStartTime.toLocaleTimeString()}</div>
            <div>Duration: {getMonitoringDuration()}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PatientInfo;
