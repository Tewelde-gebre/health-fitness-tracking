import React, { useState, useEffect } from 'react';
import Sidebar from '../components/common/Sidebar';
import ProfilePanel from '../components/profile/ProfilePanel';
import StatsGrid from '../components/dashboard/StatsCard';
import StepsChart from '../components/dashboard/StepsChart';
import ActivityCharts from '../components/dashboard/ActivityCharts';
import { Search, Loader2 } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [monthlyData, setMonthlyData] = useState([]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [todayRes, monthlyRes] = await Promise.all([
                    api.get('/stats/today'),
                    api.get('/stats/monthly')
                ]);
                setStats(todayRes.data);

                // Format monthly data for Recharts
                const formattedMonthly = (monthlyRes.data.dailyStats || []).map(stat => ({
                    name: new Date(stat.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                    steps: stat.steps,
                    value: stat.calories // For small charts
                }));
                setMonthlyData(formattedMonthly);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    return (
        <div className="flex flex-col gap-10">
            {/* Header / Search */}
            <div className="flex items-center justify-between">
                <div className="relative w-full max-w-2xl">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search"
                        className="w-full bg-[#1a1c24] text-white pl-12 pr-4 py-4 rounded-2xl border-none focus:ring-2 focus:ring-[#b0f2e1]/50 outline-none transition-all placeholder:text-gray-500"
                    />
                </div>
            </div>

            {/* Content */}
            <StatsGrid stats={stats} loading={loading} />

            <StepsChart data={monthlyData.length > 0 ? monthlyData : undefined} />

            <ActivityCharts />
        </div>
    );
};

export default Dashboard;
