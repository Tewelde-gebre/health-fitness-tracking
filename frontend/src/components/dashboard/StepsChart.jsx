import React from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

const defaultData = [
    { name: 'Jan', steps: 2200 },
    { name: 'Feb', steps: 3000 },
    { name: 'Mar', steps: 7800 },
    { name: 'Apr', steps: 4500 },
    { name: 'May', steps: 8500 },
    { name: 'Jun', steps: 7000 },
    { name: 'Jul', steps: 9000 },
    { name: 'Aug', steps: 8200 },
    { name: 'Sep', steps: 7500 },
    { name: 'Oct', steps: 5000 },
    { name: 'Nov', steps: 4200 },
    { name: 'Dec', steps: 6000 },
];

const StepsChart = ({ data }) => {
    return (
        <div className="bg-[#1a1c24] p-8 rounded-[32px] w-full flex flex-col gap-6 group hover:shadow-xl hover:shadow-cyan-500/5 transition-all duration-300">
            <div className="flex items-center justify-between">
                <h2 className="text-white font-bold text-lg">Steps Overview</h2>
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest bg-[#11131a] px-3 py-1 rounded-full">Monthly View</div>
            </div>
            <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data || defaultData}>
                        <defs>
                            <linearGradient id="colorSteps" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#b0f2e1" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#b0f2e1" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2a2e3a" />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#6b7280', fontSize: 11 }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#6b7280', fontSize: 11 }}
                            tickFormatter={(value) => `${value > 0 ? value / 1000 + 'K' : 0}`}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#11131a',
                                border: '1px solid #2a2e3a',
                                borderRadius: '16px',
                                color: '#fff',
                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.4)'
                            }}
                            cursor={{ stroke: '#b0f2e1', strokeWidth: 1 }}
                            itemStyle={{ color: '#b0f2e1', fontWeight: 'bold' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="steps"
                            stroke="#b0f2e1"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorSteps)"
                            animationDuration={1500}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default StepsChart;
