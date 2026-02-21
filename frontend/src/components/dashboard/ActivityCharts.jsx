import React from 'react';
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip } from 'recharts';

const defaultData = [
    { name: 'M', value: 40 },
    { name: 'T', value: 70 },
    { name: 'W', value: 45 },
    { name: 'T', value: 30 },
    { name: 'F', value: 40 },
    { name: 'S', value: 35 },
    { name: 'S', value: 50 },
];

const SmallBarChart = ({ title, color, data }) => (
    <div className="bg-[#1a1c24] p-6 rounded-[24px] flex-1 flex flex-col gap-4 group hover:bg-[#20232d] transition-all duration-300">
        <h3 className="text-white font-bold text-sm tracking-tight">{title}</h3>
        <div className="h-[120px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data || defaultData}>
                    <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#4b5563', fontSize: 10, fontWeight: 'bold' }}
                    />
                    <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} content={() => null} />
                    <Bar
                        dataKey="value"
                        fill={color}
                        radius={[4, 4, 4, 4]}
                        barSize={12}
                        animationDuration={2000}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    </div>
);

const ActivityCharts = ({ data }) => {
    return (
        <div className="flex flex-col lg:flex-row gap-6 w-full">
            <SmallBarChart title="Activity Level" color="#f97316" data={data} />
            <SmallBarChart title="Nutrition" color="#f472b6" data={data} />
            <SmallBarChart title="Hydration Level" color="#38bdf8" data={data} />
        </div>
    );
};

export default ActivityCharts;
