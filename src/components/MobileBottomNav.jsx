// components/MobileBottomNav.jsx
"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { dashboardApi } from "../lib/api/dashboard";

const MobileBottomNav = ({ onMoreClick }) => {
  const location = useLocation();
  const [badgeCounts, setBadgeCounts] = useState({});

  useEffect(() => {
    const fetchBadgeCounts = async () => {
      try {
        const statsres = await dashboardApi.getQuickStats();
        const stats = statsres?.overview;
        setBadgeCounts({
          users: stats.users || 0,
          studentProfiles: stats.studentProfiles || 0,
          centers: stats.centers || 0,
          blogs: stats.blogs || 0,
          courses: stats.courses || 0,
          careers: stats.activeCareers || 0,
          tests: stats.testStats?.total || 0,

          applications: stats.applications || 0,
        });
      } catch (err) {
        console.error("Failed to fetch badge counts:", err);
      }
    };

    fetchBadgeCounts();
  }, []);
  const isActive = (path) => {
    return location.pathname === path;
  };

  const quickItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
      badge: null,
    },
    {
      name: "Users",
      path: "/manage-users",
      icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z",
      badge: badgeCounts.users,
    },
    {
      name: "Blogs",
      path: "/manage-blogs",
      icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
      badge: badgeCounts.blogs,
    },
    {
      name: "More",
      path: "#more",
      icon: "M4 6h16M4 12h16M4 18h16",
      action: onMoreClick,
      badge: null,
    },
  ];

  return (
    <motion.nav
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-lg border-t border-gray-200/50 dark:border-gray-700/50 shadow-2xl z-20"
    >
      <div className="flex justify-around items-center h-22 px-4">
        {quickItems.map((item) => {
          const isActiveItem = isActive(item.path);

          if (item.action) {
            // More button with action
            return (
              <motion.button
                key={item.path}
                whileTap={{ scale: 0.95 }}
                onClick={item.action}
                className={`flex flex-col items-center justify-center relative p-2 rounded-xl transition-all duration-200 ${
                  isActiveItem
                    ? "text-green-600 transform -translate-y-1"
                    : "text-gray-600 dark:text-gray-300 hover:text-green-500"
                }`}
              >
                {isActiveItem && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute -top-2 w-12 h-1 bg-green-500 rounded-full"
                  />
                )}
                <div
                  className={`p-2 rounded-lg ${
                    isActiveItem ? "bg-green-500/10" : "bg-transparent"
                  }`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d={item.icon}
                    />
                  </svg>
                </div>
                <span
                  className={`text-xs mt-1 font-medium ${
                    isActiveItem
                      ? "text-green-600"
                      : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  {item.name}
                </span>
                {item.badge && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </motion.button>
            );
          } else {
            // Regular navigation link
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center relative p-2 rounded-xl transition-all duration-200 ${
                  isActiveItem
                    ? "text-green-600 transform -translate-y-1"
                    : "text-gray-600 dark:text-gray-300 hover:text-green-500"
                }`}
              >
                {isActiveItem && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute -top-2 w-12 h-1 bg-green-500 rounded-full"
                  />
                )}
                <div
                  className={`p-2 rounded-lg ${
                    isActiveItem ? "bg-green-500/10" : "bg-transparent"
                  }`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d={item.icon}
                    />
                  </svg>
                </div>
                <span
                  className={`text-xs mt-1 font-medium ${
                    isActiveItem
                      ? "text-green-600"
                      : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  {item.name}
                </span>
                {item.badge && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          }
        })}
      </div>
    </motion.nav>
  );
};

export default MobileBottomNav;
