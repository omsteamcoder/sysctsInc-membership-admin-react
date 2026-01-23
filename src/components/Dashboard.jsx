"use client";

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  dashboardApi, 
  paymentsApi, 
  ticketsApi 
} from "./../lib/api-client";

const Dashboard = () => {
  const [stats, setStats] = useState({
    overview: {},
    systemHealth: null,
    applicationStats: null,
    paymentStats: null,
    ticketStats: null
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAllDashboardData = async () => {
      setIsLoading(true);
      try {
        const [
          quickStats, 
          recentActs, 
          systemHealth, 
          appStats, 
          paymentStats, 
          ticketStats
        ] = await Promise.allSettled([
          dashboardApi.getQuickStats(),
          dashboardApi.getRecentActivities(),
          dashboardApi.getSystemHealth(),
          dashboardApi.getApplicationStats(),
          paymentsApi.getStatsSummary(),
          ticketsApi.getStatsSummary()
        ]);

        setStats({
          overview: quickStats.status === 'fulfilled' ? quickStats.value.overview : {},
          systemHealth: systemHealth.status === 'fulfilled' ? systemHealth.value : null,
          applicationStats: appStats.status === 'fulfilled' ? appStats.value : null,
          paymentStats: paymentStats.status === 'fulfilled' ? paymentStats.value : null,
          ticketStats: ticketStats.status === 'fulfilled' ? ticketStats.value : null,
        });

        if (recentActs.status === 'fulfilled') {
          setRecentActivities(recentActs.value || []);
        }
      } catch (err) {
        setError("Unable to sync with administrative services.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchAllDashboardData();
  }, []);

  if (isLoading) return <LoadingSkeleton />;

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950 p-4 lg:p-8 space-y-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400 font-medium">
            Welcome back, here's what's happening today.
          </p>
        </div>
        
        {stats.systemHealth && (
          <div className="flex items-center gap-3 px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span className="text-sm font-bold text-gray-700 dark:text-gray-300">
              System: <span className="text-emerald-500">{stats.systemHealth.status || "Operational"}</span>
            </span>
          </div>
        )}
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Users" 
          value={stats.overview.users} 
          trend="+12.5%" 
          link="/manage-users"
          icon={<UserIcon />}
          theme="blue"
        />
        <StatCard 
          title="Revenue" 
          value={`₹${stats.paymentStats?.totalAmount?.toLocaleString() || 0}`} 
          trend="+8.2%"
          link="/manage-payments"
          icon={<CurrencyIcon />}
          theme="emerald"
        />
        <StatCard 
          title="Open Tickets" 
          value={stats.ticketStats?.openTickets || 0} 
          trend="-2.4%"
          link="/manage-tickets"
          icon={<TicketIcon />}
          theme="amber"
        />
        <StatCard 
          title="Published Blogs" 
          value={stats.overview.blogs || 0} 
          trend="+5"
          link="/manage-blogs"
          icon={<BlogIcon />}
          theme="rose"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Activity Feed */}
        <section className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Activity Timeline</h3>
            <button className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">View All</button>
          </div>
          <div className="p-6">
            <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent dark:before:via-gray-800">
              {recentActivities.length > 0 ? recentActivities.map((log, idx) => (
                <div key={idx} className="relative flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className={`absolute left-0 w-10 h-10 rounded-full border-4 border-white dark:border-gray-900 flex items-center justify-center ${log.color_class?.replace('bg-', 'text-') || 'text-gray-400'} bg-white dark:bg-gray-800 shadow-sm z-10`}>
                       <div className={`w-2 h-2 rounded-full ${log.color_class || 'bg-gray-400'}`} />
                    </div>
                    <div className="ml-14">
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{log.message}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{new Date(log.timestamp || log.time).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="text-center py-12">
                   <p className="text-gray-400 font-medium">No activity to report.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <aside className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-6 text-white shadow-lg shadow-indigo-200 dark:shadow-none">
            <h3 className="text-lg font-bold mb-2">Power Actions</h3>
            <p className="text-indigo-100 text-sm mb-6 opacity-90">Manage your core modules instantly.</p>
            <div className="grid grid-cols-2 gap-4">
              <QuickActionBtn to="/add-user" label="New User" icon={<PlusIcon />} />
              <QuickActionBtn to="/addblogs" label="New Blog" icon={<EditIcon />} />
              <QuickActionBtn to="/add-package" label="Package" icon={<PackageIcon />} />
              <QuickActionBtn to="/settings" label="Config" icon={<SettingsIcon />} />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-6">
             <h3 className="text-lg font-bold mb-4 dark:text-white">Help & Support</h3>
             <p className="text-sm text-gray-500 mb-4">Facing issues with the dashboard sync?</p>
             <button className="w-full py-3 px-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-xl font-bold transition-all text-sm">
               Open Support Ticket
             </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

// --- Styled Sub-components ---

const StatCard = ({ title, value, trend, link, icon, theme }) => {
  const themes = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    rose: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
  };

  return (
    <div className="group bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200 dark:border-gray-800 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${themes[theme]}`}>
          {icon}
        </div>
        <span className={`text-xs font-bold px-2 py-1 rounded-lg ${trend.includes('+') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {trend}
        </span>
      </div>
      <div>
        <p className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</p>
        <h4 className="text-3xl font-black text-gray-900 dark:text-white mt-1">{value || 0}</h4>
      </div>
      <Link to={link} className="mt-4 flex items-center text-sm font-bold text-indigo-600 group-hover:gap-2 transition-all">
        Detail View <ArrowRightIcon />
      </Link>
    </div>
  );
};

const QuickActionBtn = ({ to, label, icon }) => (
  <Link to={to} className="flex flex-col items-center justify-center p-4 bg-white/10 hover:bg-white/20 rounded-2xl backdrop-blur-md transition-all border border-white/10 group">
    <div className="mb-2 group-hover:scale-110 transition-transform">{icon}</div>
    <span className="text-xs font-bold">{label}</span>
  </Link>
);

const LoadingSkeleton = () => (
  <div className="p-8 space-y-8 animate-pulse">
    <div className="h-10 w-48 bg-gray-200 dark:bg-gray-800 rounded-lg" />
    <div className="grid grid-cols-4 gap-6">
      {[1,2,3,4].map(i => <div key={i} className="h-40 bg-gray-200 dark:bg-gray-800 rounded-3xl" />)}
    </div>
  </div>
);

// --- Icons (SVG) ---
const UserIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
const CurrencyIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const TicketIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>;
const BlogIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l4 4v10a2 2 0 01-2 2z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 4v4h4" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h3" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12h10" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16h10" /></svg>;
const ArrowRightIcon = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>;
const PlusIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;
const EditIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
const PackageIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>;
const SettingsIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /></svg>;

export default Dashboard;