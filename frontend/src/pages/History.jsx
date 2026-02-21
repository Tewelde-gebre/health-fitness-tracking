import {
    Calendar,
    ChevronLeft,
    ChevronRight,
    TrendingUp,
    Activity,
    Download,
    Filter,
    ArrowUpRight,
    ArrowDownRight
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import api from '../api';

const StatCard = ({ title, value, unit, trend, icon: Icon, color }) => (
    <div className="bg-[#1a1c24] p-6 rounded-3xl border border-gray-800/50 hover:border-[#b0f2e1]/30 transition-all group">
        <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-2xl bg-${color}-500/10 text-${color}-400 group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5" />
            </div>
            {trend && (
                <div className={`flex items-center gap-1 text-xs font-medium ${trend > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {trend > 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {Math.abs(trend)}%
                </div>
            )}
        </div>
        <div className="space-y-1">
            <h4 className="text-gray-500 text-sm font-medium">{title}</h4>
            <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white tracking-tight">{value}</span>
                <span className="text-gray-500 text-xs uppercase tracking-wider font-semibold">{unit}</span>
            </div>
        </div>
    </div>
);

const History = () => {
    const [loading, setLoading] = useState(true);
    const [historyData, setHistoryData] = useState(null);
    const [dateRange, setDateRange] = useState({
        start: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0]
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/history?startDate=${dateRange.start}&endDate=${dateRange.end}`);
            setHistoryData(data);
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [dateRange]);

    const handleExport = () => {
        if (!historyData) return;
        const headers = ['Date', 'Steps', 'Calories', 'Distance (km)', 'Sleep (hrs)', 'Water (L)'];
        const rows = historyData.dailyBreakdown.map(d => [
            new Date(d.date).toLocaleDateString(),
            d.steps,
            d.calories,
            d.distance,
            d.sleepHours,
            d.waterLiters
        ]);

        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `fitness_history_${dateRange.start}_to_${dateRange.end}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="flex flex-col gap-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Progress History</h1>
                    <p className="text-gray-500 font-medium">Analyze your journey and health trends</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center bg-[#1a1c24] rounded-2xl border border-gray-800 p-1">
                        <input
                            type="date"
                            value={dateRange.start}
                            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                            className="bg-transparent text-white px-4 py-2 text-sm outline-none focus:text-[#b0f2e1] transition-colors"
                        />
                        <div className="w-px h-4 bg-gray-800" />
                        <input
                            type="date"
                            value={dateRange.end}
                            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                            className="bg-transparent text-white px-4 py-2 text-sm outline-none focus:text-[#b0f2e1] transition-colors"
                        />
                    </div>
                    <button
                        onClick={handleExport}
                        className="bg-[#1a1c24] text-gray-400 hover:text-white p-3.5 rounded-2xl border border-gray-800 transition-all hover:border-gray-700"
                    >
                        <Download className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Steps"
                    value={historyData?.summary.totalSteps.toLocaleString() || 0}
                    unit="steps"
                    icon={TrendingUp}
                    color="blue"
                />
                <StatCard
                    title="Calories Burnt"
                    value={historyData?.summary.totalCalories.toLocaleString() || 0}
                    unit="kcal"
                    icon={Activity}
                    color="rose"
                />
                <StatCard
                    title="Total Distance"
                    value={historyData?.summary.totalDistance.toFixed(1) || 0}
                    unit="km"
                    icon={TrendingUp}
                    color="emerald"
                />
                <StatCard
                    title="Avg Daily steps"
                    value={historyData?.summary.avgSteps.toLocaleString() || 0}
                    unit="steps"
                    icon={Calendar}
                    color="amber"
                />
            </div>

            {/* Charts Section */}
            <div className="bg-[#1a1c24] p-8 rounded-[2rem] border border-gray-800/50">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold text-white flex items-center gap-3">
                        <Activity className="w-6 h-6 text-[#b0f2e1]" />
                        Activity Trends
                    </h3>
                </div>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={historyData?.dailyBreakdown}>
                            <defs>
                                <linearGradient id="colorSteps" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#b0f2e1" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#b0f2e1" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2a2d3a" />
                            <XAxis
                                dataKey="date"
                                tickFormatter={(str) => new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#6b7280', fontSize: 12 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#6b7280', fontSize: 12 }}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#1a1c24',
                                    borderRadius: '16px',
                                    border: '1px solid #374151',
                                    color: '#fff'
                                }}
                                itemStyle={{ color: '#b0f2e1' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="steps"
                                stroke="#b0f2e1"
                                strokeWidth={3}
                                fillOpacity={1}
                                fill="url(#colorSteps)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Table Breakdown */}
            <div className="bg-[#1a1c24] rounded-[2rem] border border-gray-800/50 overflow-hidden">
                <div className="p-8 border-b border-gray-800 flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white">Daily Breakdown</h3>
                    <Filter className="w-5 h-5 text-gray-500" />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-[#0d0f14]/50">
                            <tr>
                                <th className="px-8 py-5 text-gray-500 font-semibold text-xs uppercase tracking-wider">Date</th>
                                <th className="px-8 py-5 text-gray-500 font-semibold text-xs uppercase tracking-wider text-center">Steps</th>
                                <th className="px-8 py-5 text-gray-500 font-semibold text-xs uppercase tracking-wider text-center">Calories</th>
                                <th className="px-8 py-5 text-gray-500 font-semibold text-xs uppercase tracking-wider text-center">Workouts</th>
                                <th className="px-8 py-5 text-gray-500 font-semibold text-xs uppercase tracking-wider text-center">Distance</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/30">
                            {historyData?.dailyBreakdown.map((day, idx) => (
                                <tr key={idx} className="hover:bg-white/[0.02] transition-colors group">
                                    <td className="px-8 py-5 text-white font-medium">
                                        {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                    </td>
                                    <td className="px-8 py-5 text-center text-[#b0f2e1] font-bold">{day.steps.toLocaleString()}</td>
                                    <td className="px-8 py-5 text-center text-white">{day.calories} kcal</td>
                                    <td className="px-8 py-5 text-center">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${day.schedules > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-800 text-gray-500'}`}>
                                            {day.schedules} tasks
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 text-center text-gray-400">{day.distance} km</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default History;
