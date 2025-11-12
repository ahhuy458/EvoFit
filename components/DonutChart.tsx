import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { useTheme } from '../contexts/ThemeContext';

interface DonutChartProps {
    value: number;
    total: number;
    color: string;
    label: string;
}

const DonutChart: React.FC<DonutChartProps> = ({ value, total, color, label }) => {
    const { mode } = useTheme();
    const data = [
        { name: 'Consumed', value: value },
        { name: 'Remaining', value: Math.max(0, total - value) },
    ];
    const COLORS = [color, mode === 'dark' ? '#2C2C2C' : '#E5E7EB']; // Active color, background color

    return (
        <div className="relative w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius="80%"
                        outerRadius="100%"
                        fill="#8884d8"
                        paddingAngle={value > 0 && (total - value > 0) ? 2 : 0}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                        cornerRadius={5}
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">{Math.round(value)}</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
            </div>
        </div>
    );
};

export default DonutChart;