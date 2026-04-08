"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  X,
  ExternalLink,
  LogOut,
  LayoutDashboard,
  Users,
  UserCircle,
  FileText,
  Package,
  CreditCard,
  Ticket,
  ShieldCheck,
  History,
  PlusCircle,
  Layers,
  CalendarCheck,
  MapPin,
  
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
const MobileSidebar = ({ isOpen, onClose, badgeCounts }) => {
  const { logout } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    LogOut();
    onClose();
  };

  const navGroups = [
    {
      label: "Overview",
      items: [
        {
          name: "Dashboard",
          path: "/dashboard",
          icon: <LayoutDashboard size={20} />,
        },
      ],
    },
    {
      label: "Management",
      items: [
        {
          name: "Users",
          path: "/manage-users",
          icon: <Users size={20} />,
          badge: badgeCounts.users,
        },
        {
          name: "Profiles",
          path: "/manage-profiles",
          icon: <UserCircle size={20} />,
          badge: badgeCounts.profiles,
        },
        {
          name: "Kyc",
          path: "/kyc-approval",
          icon: <UserCircle size={20} />,
          badge: badgeCounts.profiles,
        },
        {
          name: "Blogs",
          path: "/manage-blogs",
          icon: <FileText size={20} />,
          badge: badgeCounts.blogs,
        },
        {
          name: "Packages",
          path: "/manage-packages",
          icon: <Package size={20} />,
          badge: badgeCounts.packages,
        },
      ],
    },
    {
      label: "Operations",
      items: [
        {
          name: "Payments",
          path: "/manage-payments",
          icon: <CreditCard size={20} />,
          badge: badgeCounts.payments,
        },
        {
          name: "Tickets",
          path: "/manage-tickets",
          icon: <Ticket size={20} />,
          badge: badgeCounts.tickets,
        },
        {
          name: "Roles",
          path: "/manage-roles",
          icon: <ShieldCheck size={20} />,
          badge: badgeCounts.roles,
        },
        {
          name: "Audit Logs",
          path: "/audit-logs",
          icon: <History size={20} />,
          badge: badgeCounts.auditLogs,
        },
      ],
    },
    {
      label: "Tour Management",
      items: [
        {
          name: "Tour Dashboard",
          path: "/tour-dashboard",
          icon: <LayoutDashboard size={20} />,
        },
        {
          name: "Tour Packages",
          path: "/tour-packages",
          icon: <Package size={20} />,
        },
        {
          name: "Tour Categories",
          path: "/tour-categories",
          icon: <Layers size={20} />,
        },
        {
          name: "Tour Destinations",
          path: "/tour-destinations",
          icon: <MapPin size={20} />, // 👈 add icon
        },
        {
          name: "Tour Bookings",
          path: "/tour-bookings",
          icon: <CalendarCheck size={20} />,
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
            onClick={onClose}
            className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[60] lg:hidden"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 w-[280px] bg-white dark:bg-gray-950 shadow-2xl z-[70] lg:hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-6 flex items-center justify-between border-b border-gray-100 dark:border-gray-800">
              <div>
                <h2 className="font-black text-gray-900 dark:text-white">
                  Subha<span className="text-indigo-600">Yathra</span>
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Online
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 bg-gray-50 dark:bg-gray-900 rounded-xl text-gray-500"
              >
                <X size={20} />
              </button>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto py-4 px-4 space-y-6 no-scrollbar">
              {/* External Link Quick Action */}
              <a
                href={import.meta.env.VITE_API_CLIENT_URL || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl border border-indigo-100 dark:border-indigo-500/20 group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white dark:bg-gray-900 rounded-lg text-indigo-600 shadow-sm">
                    <ExternalLink size={18} />
                  </div>
                  <span className="text-sm font-bold text-indigo-900 dark:text-indigo-300">
                    Live Website
                  </span>
                </div>
              </a>

              {navGroups.map((group, idx) => (
                <div key={idx} className="space-y-2">
                  <h3 className="px-4 text-[10px] font-black uppercase tracking-widest text-gray-400">
                    {group.label}
                  </h3>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const active = isActive(item.path);
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={onClose}
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                            active
                              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none"
                              : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900"
                          }`}
                        >
                          <span
                            className={active ? "text-white" : "text-gray-400"}
                          >
                            {item.icon}
                          </span>
                          <span className="text-sm font-bold flex-1">
                            {item.name}
                          </span>
                          {item.badge > 0 && (
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                active
                                  ? "bg-white/20 text-white"
                                  : "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-3 w-full p-4 bg-rose-50 dark:bg-rose-500/10 text-rose-600 rounded-2xl font-bold text-sm hover:bg-rose-100 transition-colors"
              >
                <LogOut size={18} />
                Sign Out
              </button>
              <p className="text-[10px] text-center text-gray-400 mt-4 font-medium uppercase tracking-tighter">
                v2.4.0 — {import.meta.env.VITE_COMPANY_NAME}
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default MobileSidebar;
