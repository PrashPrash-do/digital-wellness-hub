
import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { HistoricalData } from '@/hooks/useHealthData';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';

interface VitalsChartProps {
  title: string;
  data: Array<{value: number, timestamp: Date}>;
  dataKey: string;
  color: string;
  yAxisDomain?: [number, number];
  unit: string;
  className?: string;
}

const formatTime = (timestamp: Date) => {
  return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

const VitalsChart: React.FC<VitalsChartProps> = ({ 
  title, 
  data, 
  dataKey, 
  color,
  yAxisDomain,
  unit,
  className = '' 
}) => {
  // Format the data for the chart
  const chartData = data.map(item => ({
    value: item.value,
    time: formatTime(item.timestamp),
  }));

  return (
    <Card className={`overflow-hidden transition-all duration-300 hover:shadow-md h-full ${className}`}>
      <CardHeader className="p-4 pb-2">
        <div className="font-medium">{title}</div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 10 }} 
                interval="preserveStartEnd"
                minTickGap={50}
              />
              <YAxis 
                domain={yAxisDomain || ['auto', 'auto']}
                tick={{ fontSize: 10 }}
                width={30}
              />
              <Tooltip
                formatter={(value) => [`${value}${unit}`, dataKey]}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={color} 
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />
              <Legend />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default VitalsChart;
