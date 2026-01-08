"use client";

import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import MobileSidebar from "../components/MobileSidebar";
import MobileBottomNav from "../components/MobileBottomNav";
import { dashboardApi } from "../lib/api/dashboard";
import { motion, AnimatePresence } from "framer-motion";

const AdminLayout = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [badgeCounts, setBadgeCounts] = useState({});

  useEffect(() => {
    const fetchBadgeCounts = async () => {
      try {
        const statsres = await dashboardApi.getQuickStats();
        const testStats = statsres.testStats || {};

        const stats = statsres?.overview;
        setBadgeCounts({
          users: stats.users || 0,
          studentProfiles: stats.studentProfiles || 0,
          centers: stats.centers || 0,
          blogs: stats.blogs || 0,
          courses: stats.courses || 0,
          careers: stats.activeCareers || 0,
          applications: stats.applications || 0,
          tests: testStats?.total || 0
        });
      } catch (err) {
        console.error("Failed to fetch badge counts:", err);
      }
    };

    fetchBadgeCounts();
  }, []);

  // Check if screen is mobile
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    // Initial check
    checkIfMobile();

    // Add event listeners
    window.addEventListener("resize", checkIfMobile);
    window.addEventListener("scroll", handleScroll);

    // Cleanup
    return () => {
      window.removeEventListener("resize", checkIfMobile);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close mobile sidebar when location changes or window resizes to desktop
  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [location]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Get current page title based on route
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes("dashboard")) return "Dashboard";
    if (path.includes("manage-users")) return "Users";
    if (path.includes("manage-profiles")) return "Profiles";
    if (path.includes("manage-blogs")) return "Blogs";
    if (path.includes("manage-careers")) return "Careers";
    if (path.includes("settings")) return "Settings";
    return "Dashboard";
  };

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      <MobileSidebar
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
        badgeCounts={badgeCounts}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Enhanced Header */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className={`sticky top-0 z-30 transition-all duration-300 ${
            isScrolled
              ? "bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg shadow-lg border-b border-gray-200/50 dark:border-gray-700/50"
              : "bg-gradient-to-r from-teal-900 to-teal-900 shadow-md"
          }`}
        >
          <div className="flex justify-between items-center py-3 px-4 md:px-8">
            <div className="flex items-center space-x-3">
              {/* Menu button for mobile */}
              {isMobile && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsMobileSidebarOpen(true)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white focus:outline-none"
                >
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                </motion.button>
              )}

              <div className="flex items-center space-x-3">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className={`hidden md:flex items-center justify-center w-10 h-10 rounded-xl ${
                    isScrolled ? "bg-green-600" : "bg-white/20"
                  }`}
                >
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </motion.div>
                <div>
                  <h1
                    className={`text-xl md:text-2xl font-bold ${
                      isScrolled
                        ? "text-gray-800 dark:text-white"
                        : "text-white"
                    }`}
                  >
                    {import.meta.env.VITE_COMPANY_NAME}
                  </h1>
                  <p
                    className={`text-sm ${
                      isScrolled
                        ? "text-gray-600 dark:text-gray-300"
                        : "text-green-200"
                    }`}
                  >
                    {getPageTitle()}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* User Profile */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="flex items-center space-x-3"
              >
                <div className="hidden md:block text-right">
                  <p
                    className={`font-medium text-sm ${
                      isScrolled
                        ? "text-gray-800 dark:text-white"
                        : "text-white"
                    }`}
                  >
                    Admin User
                  </p>
                  <p
                    className={`text-xs ${
                      isScrolled
                        ? "text-gray-600 dark:text-gray-300"
                        : "text-green-200"
                    }`}
                  >
                    Administrator
                  </p>
                </div>
                <motion.div whileHover={{ scale: 1.1 }} className="relative">
                  <div className="w-10 h-10 md:w-12 md:h-12">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="relative"
                    >
                      <img
                        src="/profile.png"
                        alt="Profile"
                        className="w-10 h-10 rounded-full object-cover border-2 border-green-400 shadow-lg"
                      />
                      <div className="absolute bottom-0 right-0 w-2 h-2 bg-green-400 rounded-full border-2 border-green-900"></div>
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.header>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 overflow-auto pb-20 lg:pb-8 min-w-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="max-w-7xl mx-auto mb-10"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Enhanced Mobile Navigation Bar */}
      {isMobile && (
        <MobileBottomNav onMoreClick={() => setIsMobileSidebarOpen(true)} />
      )}
    </div>
  );
};

export default AdminLayout;
