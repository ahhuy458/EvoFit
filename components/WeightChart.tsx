import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { WeightEntry } from '../types';
import { useTheme } from '../contexts/ThemeContext';

interface WeightChartProps {
    data: WeightEntry[];
}

const themeColors = {
    orange: '#FF7A00',
    blue: '#2196F3',
    teal: '#009688',
    purple: '#9C27B0',
};

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white dark:bg-brand-dark p-2 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg">
                <p className="label text-sm text-gray-600 dark:text-gray-300">{`${new Date(label).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}</p>
                <p className="intro text-gray-900 dark:text-white font-semibold">{`${payload[0].value} kg`}</p>
            </div>
        );
    }
    return null;
};

const WeightChart: React.FC<WeightChartProps> = ({ data }) => {
    const { theme, mode } = useTheme();

    if (data.length < 2) {
        return <div className="text-center text-gray-500 dark:text-gray-400 p-8 h-[200px] flex items-center justify-center">Log at least two entries to see your progress chart.</div>
    }

    const chartData = data.map(entry => ({
        ...entry,
        timestamp: new Date(entry.date).getTime(),
    }));
    
    const tickColor = mode === 'dark' ? '#9CA3AF' : '#6B7280';
    const gridColor = mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

    return (
        <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer>
                <LineChart
                    data={chartData}
                    margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis 
                        dataKey="timestamp" 
                        type="number"
                        scale="time"
                        domain={['dataMin', 'dataMax']}
                        tickFormatter={(unixTime) => new Date(unixTime).toLocaleDateString('en-US', { month: 'short' })}
                        stroke={tickColor}
                        tick={{ fontSize: 12, fill: tickColor }}
                    />
                    <YAxis 
                        stroke={tickColor} 
                        tick={{ fontSize: 12, fill: tickColor }}
                        domain={['dataMin - 1', 'dataMax + 1']}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--color-brand-primary)', strokeWidth: 1, strokeDasharray: '3 3' }} />
                    <Line type="monotone" dataKey="weight" stroke={themeColors[theme]} strokeWidth={2} dot={{ r: 4, fill: themeColors[theme] }} activeDot={{ r: 6, stroke: mode === 'dark' ? '#121212' : '#FFFFFF', strokeWidth: 2 }}/>
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default WeightChart;