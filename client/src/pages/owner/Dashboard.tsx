import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line } from 'recharts';
import { OwnerService } from '../../services/owner.service';
import { CalendarRange, Activity, DollarSign } from 'lucide-react';

export default function OwnerDashboard() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const dashboardData = await OwnerService.getDashboard();
        setData(dashboardData);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) {
    return <div className="p-8 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-energy-600"></div></div>;
  }

  if (!data) {
    return <div className="p-8 text-center text-zinc-500">Failed to load dashboard data.</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-black uppercase tracking-tight text-ink">Dashboard</h1>
        <p className="text-zinc-500">Welcome back! Here's an overview of your facilities.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-xl">
            <CalendarRange className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">Total Bookings</p>
            <p className="text-3xl font-black font-display">{data.totalBookings}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-energy-50 text-energy-600 rounded-xl">
            <DollarSign className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">Total Earnings</p>
            <p className="text-3xl font-black font-display">${data.totalEarnings.toFixed(2)}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-court-50 text-court-600 rounded-xl">
            <Activity className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">Active Courts</p>
            <p className="text-3xl font-black font-display">{data.activeCourts}</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Booking Trends */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
          <h2 className="text-lg font-bold mb-4">Booking Trends (Last 30 Days)</h2>
          <div className="h-64">
            {data.trends && data.trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{fontSize: 12}} tickMargin={10} />
                  <YAxis tick={{fontSize: 12}} allowDecimals={false} />
                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                  <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-400">No data available</div>
            )}
          </div>
        </div>

        {/* Earnings Summary */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
          <h2 className="text-lg font-bold mb-4">Earnings Summary (Last 30 Days)</h2>
          <div className="h-64">
            {data.earnings && data.earnings.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.earnings}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{fontSize: 12}} tickMargin={10} />
                  <YAxis tick={{fontSize: 12}} />
                  <Tooltip cursor={{fill: '#f4f4f5'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                  <Bar dataKey="sum" fill="#f97316" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-400">No data available</div>
            )}
          </div>
        </div>

        {/* Peak Hours */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-bold mb-4">Peak Booking Hours</h2>
          <div className="h-64">
            {data.peakHours && data.peakHours.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.peakHours}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="hour" tick={{fontSize: 12}} tickMargin={10} />
                  <YAxis tick={{fontSize: 12}} allowDecimals={false} />
                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                  <Area type="monotone" dataKey="count" stroke="#10b981" fillOpacity={1} fill="url(#colorCount)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-400">No data available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
