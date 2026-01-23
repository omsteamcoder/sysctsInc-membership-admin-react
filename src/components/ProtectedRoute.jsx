import { Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const location = useLocation();

  useEffect(() => {
    // Check if token exists and is valid
    const token = localStorage.getItem("admin_sysctsInc_token");
    
    // Simple validation - you might want to add JWT validation here
    if (token && token.length > 10) { // Basic check for token length
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
      // Clear any invalid token
      localStorage.removeItem("admin_sysctsInc_token");
    }
  }, [location.pathname]); // Re-check when route changes

  // Show loading while checking authentication
  if (isAuthenticated === null) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Store the attempted URL to redirect back after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;