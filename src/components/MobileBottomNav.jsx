import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, FileText, Package, MoreHorizontal } from "lucide-react";
import { motion } from "framer-motion";

const MobileBottomNav = ({ onOpenMore }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const items = [
    { name: "Home", path: "/dashboard", icon: <LayoutDashboard size={20} /> },
    { name: "Users", path: "/manage-users", icon: <Users size={20} /> },
    { name: "Blogs", path: "/manage-blogs", icon: <FileText size={20} /> },
    { name: "Package", path: "/manage-packages", icon: <Package size={20} /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl border-t border-gray-100 dark:border-gray-800 px-4 py-3 z-50">
      <div className="flex justify-between items-center max-w-md mx-auto">
        {items.map((item) => {
          const active = isActive(item.path);
          return (
            <Link 
              key={item.path} 
              to={item.path}
              className="flex flex-col items-center gap-1 relative px-3"
            >
              {active && (
                <motion.div 
                  layoutId="bottomNavActive"
                  className="absolute -top-3 left-0 right-0 h-1 bg-indigo-600 rounded-full mx-2"
                />
              )}
              <div className={`p-1 transition-colors ${active ? "text-indigo-600" : "text-gray-400"}`}>
                {item.icon}
              </div>
              <span className={`text-[10px] font-bold ${active ? "text-indigo-600" : "text-gray-400"}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
        
        {/* More Button: Opens the Mobile Sidebar */}
        <button 
          onClick={onOpenMore}
          className="flex flex-col items-center gap-1 text-gray-400 hover:text-indigo-600 transition-colors"
        >
          <MoreHorizontal size={20} />
          <span className="text-[10px] font-bold">More</span>
        </button>
      </div>
    </nav>
  );
};

export default MobileBottomNav;