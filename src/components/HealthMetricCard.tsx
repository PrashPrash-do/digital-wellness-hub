
import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { HealthMetric, getStatusColorClass } from '@/utils/healthUtils';

interface HealthMetricCardProps {
  title: string;
  metric: HealthMetric;
  icon?: React.ReactNode;
  className?: string;
}

const HealthMetricCard: React.FC<HealthMetricCardProps> = ({ 
  title, 
  metric, 
  icon, 
  className = '' 
}) => {
  return (
    <Card className={`overflow-hidden transition-all duration-300 hover:shadow-md ${className}`}>
      <CardHeader className="p-4 pb-2 flex justify-between items-center">
        <div className="font-medium text-muted-foreground">{title}</div>
        {icon && <div className="text-health-blue">{icon}</div>}
      </CardHeader>
      <CardContent className="p-4 pt-2">
        <div className="flex justify-between items-baseline">
          <div className={`text-3xl font-bold ${getStatusColorClass(metric.status)}`}>
            {metric.value}{metric.unit}
          </div>
          
          {metric.trend && (
            <div className="text-sm">
              {metric.trend === 'up' && <span className="text-health-warning">↑</span>}
              {metric.trend === 'down' && <span className="text-health-blue">↓</span>}
              {metric.trend === 'stable' && <span className="text-health-normal">→</span>}
            </div>
          )}
        </div>
        
        <div className="mt-2 text-sm">
          <span className={`inline-block px-2 py-0.5 rounded-full ${
            metric.status === 'normal' ? 'bg-green-100 text-green-800' : 
            metric.status === 'warning' ? 'bg-amber-100 text-amber-800' : 
            'bg-red-100 text-red-800'
          }`}>
            {metric.status === 'normal' ? 'Normal' : 
             metric.status === 'warning' ? 'Warning' : 'Critical'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

export default HealthMetricCard;
