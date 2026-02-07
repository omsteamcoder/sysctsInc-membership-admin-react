"use client";

import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate, Link } from "react-router-dom";
import Sidebar from "../components/common/Sidebar";
import MobileSidebar from "../components/common/MobileSidebar";
import MobileBottomNav from "../components/common/MobileBottomNav";
import { dashboardApi, ticketsApi } from "../lib/api-client";
import { useTheme } from "../contexts/ThemeContext"; // 1. Import the hook
import { Bell, LogOut, Settings, Menu, Sun, Moon } from "lucide-react"; // 2. Import Icons
import { useAuth } from "../contexts/AuthContext";
const AdminLayout = () => {
  const { logout } = useAuth();

  const { isDarkMode, toggleTheme } = useTheme(); // 3. Use the hook
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [badgeCounts, setBadgeCounts] = useState({});
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);

    const fetchAllBadges = async () => {
      try {
        const [statsres, ticketStats] = await Promise.allSettled([
          dashboardApi.getQuickStats(),
          ticketsApi.getStatsSummary(),
        ]);
        const overview =
          statsres.status === "fulfilled" ? statsres.value?.overview : {};
        const tickets =
          ticketStats.status === "fulfilled" ? ticketStats.value : {};

        setBadgeCounts({
          users: overview?.users || 0,
          profiles: overview?.profiles || 0,
          blogs: overview?.blogs || 0,
          packages: overview?.packages || 0,
          payments: overview?.payments || 0,
          tickets: tickets?.openTickets || 0,
          roles: overview?.roles || 0,
          auditLogs: overview?.auditLogs || 0,
        });
      } catch (err) {
        console.error("Badge fetch error:", err);
      }
    };

    fetchAllBadges();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
  };

  const getPageTitle = () => {
    const pathSegments = location.pathname.split("/").filter(Boolean);
    if (pathSegments.includes("edit-profile")) return "Edit User Identity";
    const lastSegment = pathSegments.pop() || "Dashboard";
    return (
      lastSegment.charAt(0).toUpperCase() +
      lastSegment.slice(1).replace(/-/g, " ")
    );
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <div className="hidden lg:block shrink-0">
        <Sidebar badgeCounts={badgeCounts} />
      </div>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header
          className={`sticky top-0 z-40 w-full transition-all duration-300 ${
            isScrolled
              ? "bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-sm"
              : "bg-transparent"
          }`}
        >
          <div className="flex h-16 items-center justify-between px-4 sm:px-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              >
                <Menu className="w-6 h-6 dark:text-white" />
              </button>
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest hidden sm:block">
                {getPageTitle()}
              </h2>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              {/* 4. THEME TOGGLE BUTTON */}
              <button
                onClick={toggleTheme}
                className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all active:scale-90"
                title="Toggle Dark Mode"
              >
                {isDarkMode ? (
                  <Sun className="w-5 h-5 text-amber-500" />
                ) : (
                  <Moon className="w-5 h-5 text-indigo-600" />
                )}
              </button>

              <button className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-gray-900"></span>
              </button>

              <div className="h-8 w-[1px] bg-gray-200 dark:bg-gray-800 mx-2"></div>

              <div className="relative group">
                <button className="flex items-center gap-3 p-1 pr-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-2xl transition-all">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white font-bold text-xs shadow-lg">
                    AD
                  </div>
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-200 hidden md:block">
                    Admin
                  </span>
                </button>

                <div className="absolute right-0 mt-2 w-56 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all pointer-events-none group-hover:pointer-events-auto z-50">
                  <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xl p-2">
                    <Link
                      to="/settings"
                      className="flex items-center gap-3 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl"
                    >
                      <Settings className="w-4 h-4" /> Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-1 sm:p-8 pb-24 sm:pb-8">
          <Outlet context={{ badgeCounts }} />
        </main>
      </div>

      <MobileSidebar
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
        badgeCounts={badgeCounts}
      />

      <div className="lg:hidden">
        <MobileBottomNav onOpenMore={() => setIsMobileSidebarOpen(true)} />
      </div>
    </div>
  );
};

export default AdminLayout;
