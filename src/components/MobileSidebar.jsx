// components/MobileSidebar.jsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";

const MobileSidebar = ({ isOpen, onClose, badgeCounts }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_acf_token");
    navigate("/");
    onClose();
  };

  const navItems = [
    {
      title: "Content Management",
      icon: "M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z",
      items: [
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
          name: "Profiles",
          path: "/manage-profiles",
          icon: "M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z M15.5 12.5l-3 3 M8.5 12.5l3 3",
          badge: badgeCounts.studentProfiles,
        },
        {
          name: "Courses",
          path: "/manage-courses",
          icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
          badge: badgeCounts.courses,
        },
        {
          name: "Test Management",
          path: "/tests",
          icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
          badge: badgeCounts.tests,
        },
        {
          name: "Centers",
          path: "/manage-centers",
          icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
          badge: badgeCounts.centers,
        },
        {
          name: "Blogs",
          path: "/manage-blogs",
          icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
          badge: badgeCounts.blogs,
        },
        {
          name: "Careers",
          path: "/manage-careers",
          icon: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
          badge: badgeCounts.careers,
        },
        {
          name: "Job Applications",
          path: "/manage-career-application",
          icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
          badge: badgeCounts.applications,
        },
        {
          name: "Applications Leads",
          path: "/manage-application-leads",
          icon: "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
          badge: badgeCounts.leads,
        },
      ],
    },
    {
      title: "Create New",
      icon: "M12 6v6m0 0v6m0-6h6m-6 0H6",
      items: [
        {
          name: "Add User",
          path: "/add-user",
          icon: "M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z",
        },
        {
          name: "Add Profile",
          path: "/add-profile",
          icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m-3-7a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z",
        },
        {
          name: "Add Course",
          path: "/add-course",
          icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
        },
        {
          name: "Add Test",
          path: "/admin/tests/create",
          icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
        },
        {
          name: "Add Center",
          path: "/add-center",
          icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
        },
        {
          name: "Add Blog",
          path: "/addblogs",
          icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
        },
        {
          name: "Add Career",
          path: "/add-career",
          icon: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
        },
      ],
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 left-0 w-80 z-50 lg:hidden"
          >
            <div className="bg-gradient-to-br from-teal-900 to-teal-900 text-white flex flex-col h-screen overflow-y-auto">
              {/* Header */}
              <div className="p-4 border-b border-teal-700/30 bg-teal-800/20 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div>
                      <h2 className="p-2 font-bold text-sm">Admin User</h2>
                      <p className="text-xs text-green-300 flex items-center">
                        <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                        Administrator
                      </p>
                    </div>
                  </div>

                  {/* Close Button - No collapse arrow */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onClose}
                    className="p-2 rounded-lg bg-teal-700/30 hover:bg-teal-600/30 transition-colors"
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
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </motion.button>
                </div>
              </div>

              {/* Quick Action Button */}
              <div className="p-4 border-b border-teal-700/20">
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href={`${import.meta.env.VITE_API_CLIENT_URL}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-4 py-3 bg-teal-600/20 hover:bg-teal-600/30 border border-teal-500/30 rounded-xl transition-all duration-200 group"
                >
                  <div className="flex items-center">
                    <motion.div
                      animate={{ rotate: [0, 10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="p-2 bg-teal-500/20 rounded-lg mr-3"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                        />
                      </svg>
                    </motion.div>
                    <span className="font-medium text-sm">View Website</span>
                  </div>
                  <svg
                    className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </motion.a>
              </div>

              {/* Navigation - Always expanded for mobile */}
              <div className="flex-1 py-4 overflow-y-auto">
                {navItems.map((section, idx) => (
                  <div key={idx} className="mb-2">
                    <div className="flex items-center px-6 py-3">
                      <svg
                        className="w-5 h-5 mr-3 text-green-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d={section.icon}
                        />
                      </svg>
                      <span className="font-semibold text-green-200 text-sm uppercase tracking-wider">
                        {section.title}
                      </span>
                    </div>

                    <ul>
                      {section.items.map((item, itemIdx) => (
                        <li key={itemIdx}>
                          <Link
                            to={item.path}
                            onClick={onClose}
                            className={`flex items-center justify-between px-6 py-3 mx-4 rounded-xl transition-all duration-200 group ${
                              isActive(item.path)
                                ? "bg-green-500/20 text-white shadow-lg border border-green-500/30"
                                : "text-green-100 hover:bg-green-700/20 hover:text-white"
                            }`}
                          >
                            <div className="flex items-center">
                              <div
                                className={`p-2 rounded-lg mr-3 transition-colors ${
                                  isActive(item.path)
                                    ? "bg-green-500/30"
                                    : "bg-green-600/20 group-hover:bg-green-500/30"
                                }`}
                              >
                                <svg
                                  className="w-4 h-4"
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
                              <span className="font-medium text-sm">
                                {item.name}
                              </span>
                            </div>
                            {item.badge && (
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-bold ${
                                  isActive(item.path)
                                    ? "bg-white text-green-600"
                                    : "bg-green-500/30 text-green-200"
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-teal-700/30 bg-teal-800/20 backdrop-blur-sm mt-auto">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleLogout}
                  className="flex items-center w-full px-4 py-3 text-green-100 hover:bg-red-600/20 hover:text-white rounded-xl transition-all duration-200 group border border-red-500/30"
                >
                  <div className="p-2 bg-red-500/20 rounded-lg mr-3 group-hover:bg-red-500/30 transition-colors">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                  </div>
                  Logout
                </motion.button>

                <div className="mt-4 text-center">
                  <p className="text-xs text-green-300 font-medium">
                    {import.meta.env.VITE_COMPANY_NAME} Admin
                  </p>
                  <p className="text-xs text-green-400 mt-1">
                    © {new Date().getFullYear()} All Rights Reserved
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default MobileSidebar;
