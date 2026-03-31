import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  UserCircle,
  FileText,
  ExternalLink,
  Package,
  CreditCard,
  Ticket,
  ShieldCheck,
  History,
  ChevronLeft,
  Layers,
  CalendarCheck,
  MapPin,
} from "lucide-react";

const Sidebar = ({ badgeCounts }) => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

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
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? "88px" : "280px" }}
      className="h-screen sticky top-0 bg-white dark:bg-gray-950 border-r border-gray-100 dark:border-gray-800 flex flex-col z-50"
    >
      <div className="p-6 flex items-center justify-between">
        {!isCollapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2"
          >
            <div className="" /> Subha
            <span className="text-indigo-600"> Yathra</span>
          </motion.span>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors ml-auto"
        >
          <ChevronLeft
            className={`w-5 h-5 transition-transform ${isCollapsed ? "rotate-180" : ""}`}
          />
        </button>
      </div>
      <a
        href={import.meta.env.VITE_API_CLIENT_URL || "#"}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex items-center gap-3 p-4 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl border border-indigo-100 dark:border-indigo-500/20 group mx-4 transition-all ${
          isCollapsed ? "justify-center px-2" : "justify-between"
        }`}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-2 bg-white dark:bg-gray-900 rounded-lg text-indigo-600 shadow-sm shrink-0">
            <ExternalLink size={18} />
          </div>

          {/* Only show text if NOT collapsed */}
          {!isCollapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm font-bold text-indigo-900 dark:text-indigo-300 whitespace-nowrap"
            >
              Live Website
            </motion.span>
          )}
        </div>
      </a>
      <nav className="flex-1 px-4 py-4 space-y-8 overflow-y-auto no-scrollbar">
        {navGroups.map((group, idx) => (
          <div key={idx} className="space-y-2">
            {!isCollapsed && (
              <h3 className="px-4 text-[10px] font-black uppercase tracking-widest text-gray-400">
                {group.label}
              </h3>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 group relative ${
                      active
                        ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400 shadow-sm"
                        : "text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-900"
                    }`}
                  >
                    <span
                      className={`${active ? "scale-110" : "group-hover:scale-110"} transition-transform`}
                    >
                      {item.icon}
                    </span>
                    {!isCollapsed && (
                      <span className="text-sm font-bold flex-1">
                        {item.name}
                      </span>
                    )}
                    {item.badge > 0 && !isCollapsed && (
                      <span className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 text-[10px] font-black px-2 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                    {active && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="absolute left-0 w-1 h-6 bg-indigo-600 rounded-r-full"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </motion.aside>
  );
};

export default Sidebar;
