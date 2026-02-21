import React from 'react';
import { Flame, Activity, Map, Moon, Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const StatsCard = ({ icon: Icon, value, label, unit, colorClass, loading }) => (
    <div className="bg-[#1a1c24] p-6 rounded-[24px] flex flex-col items-center gap-3 transition-all duration-300 hover:bg-[#20232d] group min-h-[160px] justify-center">
        {loading ? (
            <Loader2 className="w-8 h-8 text-gray-600 animate-spin" />
        ) : (
            <>
                <div className={cn("p-3 rounded-xl mb-1 group-hover:scale-110 transition-transform", colorClass)}>
                    <Icon className="w-6 h-6" />
                </div>
                <div className="text-center">
                    <h3 className="text-2xl font-bold text-white tracking-tight">
                        {value}<span className="text-sm font-normal text-gray-400 ml-1">{unit}</span>
                    </h3>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{label}</p>
                </div>
            </>
        )}
    </div>
);

const StatsGrid = ({ stats, loading }) => {
    const displayStats = [
        {
            icon: Flame,
            value: stats?.calories || 0,
            label: 'Calories burned',
            unit: 'kcal',
            colorClass: 'bg-orange-500/10 text-orange-500'
        },
        {
            icon: Activity,
            value: stats?.steps?.toLocaleString() || 0,
            label: 'Steps',
            unit: '',
            colorClass: 'bg-emerald-500/10 text-emerald-500'
        },
        {
            icon: Map,
            value: stats?.distance || 0,
            label: 'Distance',
            unit: 'km',
            colorClass: 'bg-purple-500/10 text-purple-500'
        },
        {
            icon: Moon,
            value: stats?.sleepHours || 0,
            label: 'Sleep',
            unit: 'h',
            colorClass: 'bg-blue-500/10 text-blue-500'
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 w-full">
            {displayStats.map((stat, index) => (
                <StatsCard key={index} {...stat} loading={loading} />
            ))}
        </div>
    );
};

export default StatsGrid;
