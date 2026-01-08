"use client";

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { dashboardApi } from "./../lib/api/dashboard";

const Dashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    blogs: 0,
    activeCareers: 0,
    applications: 0,
    centers: 0,
    courses: 0,
    studentProfiles: 0,
    pendingApplications: 0,

    // NEW
    totalTests: 0,
    upcomingTests: 0,
    activeTests: 0,
    completedTests: 0,
    publishedTests: 0,
    recentTests: 0,
  });

  const [recentActivities, setRecentActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        let dashboardStats = {};
        let activitiesData = [];
        let tests = {}; // ✅ FIX: define here so it is available everywhere

        // Try to get quick stats first
        try {
          const quickStatsResponse = await dashboardApi.getQuickStats();

          // NEW: extract testStats safely
          tests = quickStatsResponse.testStats || {};

          if (quickStatsResponse.overview) {
            dashboardStats = quickStatsResponse.overview;

            if (quickStatsResponse.recentActivities) {
              activitiesData = quickStatsResponse.recentActivities;
            }
          } else {
            dashboardStats = quickStatsResponse;
          }
        } catch (quickStatsError) {
          console.warn(
            "Quick stats endpoint not available, using fallback:",
            quickStatsError
          );

          dashboardStats = await dashboardApi.getFallbackStats();
        }

        // Now tests is NEVER undefined
        setStats({
          users: dashboardStats?.users || 0,
          blogs: dashboardStats?.blogs || 0,
          activeCareers: dashboardStats?.activeCareers || 0,
          applications: dashboardStats?.applications || 0,
          centers: dashboardStats?.centers || 0,
          courses: dashboardStats?.courses || 0,
          studentProfiles: dashboardStats?.studentProfiles || 0,
          pendingApplications: dashboardStats?.pendingApplications || 0,

          // NEW TEST FIELDS — NOW SAFE
          totalTests: tests.total || 0,
          upcomingTests: tests.upcoming || 0,
          activeTests: tests.active || 0,
          completedTests: tests.completed || 0,
          publishedTests: tests.published || 0,
          recentTests: tests.recent || 0,
        });
        // Set recent activities
        if (activitiesData.length > 0) {
          const formattedActivities = activitiesData.map((activity) => ({
            type: activity.type,
            message: activity.message,
            time: new Date(activity.timestamp || activity.time || Date.now()),
            id: activity.id,
            colorClass: activity.color_class,
          }));
          setRecentActivities(formattedActivities);
        } else {
          // Try to get recent activities separately
          try {
            const activitiesResponse = await dashboardApi.getRecentActivities();
            if (activitiesResponse && activitiesResponse.length > 0) {
              const formattedActivities = activitiesResponse.map(
                (activity) => ({
                  type: activity.type,
                  message: activity.message,
                  time: new Date(
                    activity.timestamp || activity.time || Date.now()
                  ),
                  id: activity.id,
                  colorClass: activity.color_class,
                })
              );
              setRecentActivities(formattedActivities);
            } else {
              generateFallbackActivities(dashboardStats);
            }
          } catch (activitiesError) {
            console.warn(
              "Recent activities endpoint not available, using fallback:",
              activitiesError
            );
            generateFallbackActivities(dashboardStats);
          }
        }

        setError(null);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Failed to load dashboard data. Please try again.");

        // Try fallback as last resort
        try {
          const fallbackStats = await dashboardApi.getFallbackStats();
          setStats({
            users: fallbackStats.users || 0,
            blogs: fallbackStats.blogs || 0,
            activeCareers: fallbackStats.activeCareers || 0,
            applications: fallbackStats.applications || 0,
            centers: fallbackStats.centers || 0,
            courses: fallbackStats.courses || 0,
            studentProfiles: fallbackStats.studentProfiles || 0,
            pendingApplications: fallbackStats.pendingApplications || 0,
          });
          generateFallbackActivities(fallbackStats);
        } catch (fallbackError) {
          console.error("Even fallback failed:", fallbackError);
        }
      } finally {
        setIsLoading(false);
      }
    };

    const generateFallbackActivities = (dashboardStats) => {
      const activities = [];
      const now = new Date();

      if (dashboardStats?.blogs > 0) {
        activities.push({
          type: "blog",
          message: `New blog post published`,
          time: new Date(now - 2 * 60 * 60 * 1000),
          id: "fallback-blog",
        });
      }

      if (dashboardStats?.applications > 0) {
        activities.push({
          type: "career_application",
          message: `${
            dashboardStats.recentApplications || 1
          } new job application(s) received`,
          time: new Date(now - 30 * 60 * 1000),
          id: "fallback-application",
        });
      }

      if (dashboardStats?.users > 0) {
        activities.push({
          type: "user",
          message: `${dashboardStats.recentUsers || 1} new user(s) registered`,
          time: new Date(now - 5 * 60 * 60 * 1000),
          id: "fallback-user",
        });
      }

      if (dashboardStats?.courses > 0) {
        activities.push({
          type: "course",
          message: `New course added to the system`,
          time: new Date(now - 1 * 60 * 60 * 1000),
          id: "fallback-course",
        });
      }

      if (dashboardStats?.studentProfiles > 0) {
        activities.push({
          type: "student",
          message: `New student profile created`,
          time: new Date(now - 3 * 60 * 60 * 1000),
          id: "fallback-student",
        });
      }

      // Sort by time (most recent first)
      activities.sort((a, b) => b.time - a.time);
      setRecentActivities(activities.slice(0, 5));
    };

    fetchDashboardData();
  }, []);

  // Helper function to format relative time
  const getRelativeTime = (date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600)
      return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800)
      return `${Math.floor(diffInSeconds / 86400)} days ago`;

    return date.toLocaleDateString();
  };

  // Get color class based on activity type
  const getActivityColor = (type) => {
    switch (type) {
      case "blog":
        return "bg-blue-500";
      case "course":
        return "bg-orange-500";
      case "career_application":
        return "bg-green-500";
      case "user":
        return "bg-purple-500";
      case "student":
        return "bg-pink-500";
      case "center":
        return "bg-indigo-500";
      default:
        return "bg-gray-500";
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 mb-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">
          Admin Dashboard
        </h1>
        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium">
          Admin Access
        </span>
      </div>

      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 rounded text-sm flex items-center">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          <p>{error}</p>
        </div>
      )}

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* Users Card */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 transition-all hover:shadow-lg flex flex-col h-full">
          <div className="p-4 bg-gradient-to-r from-green-600 to-green-800 text-white">
            <h2 className="text-lg font-bold">Users</h2>
            <p className="text-green-100 mt-0.5 text-sm">Registered users</p>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-auto">
              <span className="text-gray-600 dark:text-gray-300 text-sm">
                Total Users
              </span>
              <span className="text-xl font-bold dark:text-white">
                {stats.users}
              </span>
            </div>
            <div className="flex flex-row space-x-2 mt-3">
              <Link
                to="/add-user"
                className="px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 transition-colors flex-1 text-center text-xs"
              >
                Add New
              </Link>
              <Link
                to="/manage-users"
                className="px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex-1 text-center text-xs"
              >
                Manage
              </Link>
            </div>
          </div>
        </div>

        {/* Blogs Card */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 transition-all hover:shadow-lg flex flex-col h-full">
          <div className="p-4 bg-gradient-to-r from-blue-800 to-blue-950 text-white">
            <h2 className="text-lg font-bold">Blogs</h2>
            <p className="text-blue-100 mt-0.5 text-sm">Share your expertise</p>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-auto">
              <span className="text-gray-600 dark:text-gray-300 text-sm">
                Total Posts
              </span>
              <span className="text-xl font-bold dark:text-white">
                {stats.blogs}
              </span>
            </div>
            <div className="flex flex-row space-x-2 mt-3">
              <Link
                to="/addblogs"
                className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex-1 text-center text-xs"
              >
                Add New
              </Link>
              <Link
                to="/manage-blogs"
                className="px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex-1 text-center text-xs"
              >
                Manage
              </Link>
            </div>
          </div>
        </div>

        {/* Courses Card */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 transition-all hover:shadow-lg flex flex-col h-full">
          <div className="p-4 bg-gradient-to-r from-teal-600 to-teal-800 text-white">
            <h2 className="text-lg font-bold">Courses</h2>
            <p className="text-teal-100 mt-0.5 text-sm">Available courses</p>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-auto">
              <span className="text-gray-600 dark:text-gray-300 text-sm">
                Total Courses
              </span>
              <span className="text-xl font-bold dark:text-white">
                {stats.courses}
              </span>
            </div>
            <div className="flex flex-row space-x-2 mt-3">
              <Link
                to="/add-course"
                className="px-3 py-1.5 bg-teal-600 text-white rounded hover:bg-teal-700 transition-colors flex-1 text-center text-xs"
              >
                Add New
              </Link>
              <Link
                to="/manage-courses"
                className="px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex-1 text-center text-xs"
              >
                Manage
              </Link>
            </div>
          </div>
        </div>

        {/* Careers Card */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 transition-all hover:shadow-lg flex flex-col h-full">
          <div className="p-4 bg-gradient-to-r from-purple-700 to-purple-900 text-white">
            <h2 className="text-lg font-bold">Careers</h2>
            <p className="text-purple-100 mt-0.5 text-sm">Job opportunities</p>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-auto">
              <span className="text-gray-600 dark:text-gray-300 text-sm">
                Active Positions
              </span>
              <span className="text-xl font-bold dark:text-white">
                {stats.activeCareers}
              </span>
            </div>
            <div className="flex flex-row space-x-2 mt-3">
              <Link
                to="/add-career"
                className="px-3 py-1.5 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors flex-1 text-center text-xs"
              >
                Add New
              </Link>
              <Link
                to="/manage-careers"
                className="px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex-1 text-center text-xs"
              >
                Manage
              </Link>
            </div>
          </div>
        </div>

        {/* Applications Card */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 transition-all hover:shadow-lg flex flex-col h-full">
          <div className="p-4 bg-gradient-to-r from-orange-600 to-orange-800 text-white">
            <h2 className="text-lg font-bold">Applications</h2>
            <p className="text-orange-100 mt-0.5 text-sm">Job applications</p>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-auto">
              <span className="text-gray-600 dark:text-gray-300 text-sm">
                Total / Pending
              </span>
              <span className="text-xl font-bold dark:text-white">
                {stats.applications} / {stats.pendingApplications}
              </span>
            </div>
            <div className="flex flex-row space-x-2 mt-3">
              <Link
                to="/manage-career-application"
                className="px-3 py-1.5 bg-orange-600 text-white rounded hover:bg-orange-700 transition-colors flex-1 text-center text-xs"
              >
                View All
              </Link>
            </div>
          </div>
        </div>

        {/* Centers Card */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 transition-all hover:shadow-lg flex flex-col h-full">
          <div className="p-4 bg-gradient-to-r from-indigo-600 to-indigo-800 text-white">
            <h2 className="text-lg font-bold">Centers</h2>
            <p className="text-indigo-100 mt-0.5 text-sm">Study centers</p>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-auto">
              <span className="text-gray-600 dark:text-gray-300 text-sm">
                Total Centers
              </span>
              <span className="text-xl font-bold dark:text-white">
                {stats.centers}
              </span>
            </div>
            <div className="flex flex-row space-x-2 mt-3">
              <Link
                to="/add-center"
                className="px-3 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors flex-1 text-center text-xs"
              >
                Add New
              </Link>
              <Link
                to="/manage-centers"
                className="px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex-1 text-center text-xs"
              >
                Manage
              </Link>
            </div>
          </div>
        </div>

        {/* Student Profiles Card */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 transition-all hover:shadow-lg flex flex-col h-full">
          <div className="p-4 bg-gradient-to-r from-pink-600 to-pink-800 text-white">
            <h2 className="text-lg font-bold">Profiles</h2>
            <p className="text-pink-100 mt-0.5 text-sm">records</p>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-auto">
              <span className="text-gray-600 dark:text-gray-300 text-sm">
                Total Profiles
              </span>
              <span className="text-xl font-bold dark:text-white">
                {stats.studentProfiles}
              </span>
            </div>
            <div className="flex flex-row space-x-2 mt-3">
              <Link
                to="/add-profile"
                className="px-3 py-1.5 bg-pink-600 text-white rounded hover:bg-pink-700 transition-colors flex-1 text-center text-xs"
              >
                Add New
              </Link>
              <Link
                to="/manage-profiles"
                className="px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex-1 text-center text-xs"
              >
                Manage
              </Link>
            </div>
          </div>
        </div>
        {/* Tests Card */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 transition-all hover:shadow-lg flex flex-col h-full">
          <div className="p-4 bg-gradient-to-r from-red-600 to-red-800 text-white">
            <h2 className="text-lg font-bold">Tests</h2>
            <p className="text-red-100 mt-0.5 text-sm">
              NEET mock tests & assignments
            </p>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-auto">
              <span className="text-gray-600 dark:text-gray-300 text-sm">
                Total Tests
              </span>
              <span className="text-xl font-bold dark:text-white">
                {stats.totalTests}
              </span>
            </div>

            <div className="grid grid-cols-2 text-xs gap-1 mt-3 text-gray-600 dark:text-gray-300">
              <p>
                Upcoming: <strong>{stats.upcomingTests}</strong>
              </p>
              <p>
                Active: <strong>{stats.activeTests}</strong>
              </p>
              <p>
                Completed: <strong>{stats.completedTests}</strong>
              </p>
              <p>
                Published: <strong>{stats.publishedTests}</strong>
              </p>
            </div>

            <div className="flex flex-row space-x-2 mt-4">
              <Link
                to="/tests"
                className="px-3 py-1.5 bg-red-600 text-white rounded hover:bg-red-700 transition-colors flex-1 text-center text-xs"
              >
                Manage Tests
              </Link>
              <Link
                to="/admin/tests/create"
                className="px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex-1 text-center text-xs"
              >
                Add Test
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-3">
          Recent Activity
        </h2>
        <div className="space-y-2">
          {recentActivities.length > 0 ? (
            recentActivities.map((activity, index) => (
              <div
                key={activity.id || index}
                className="flex flex-wrap items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <div
                  className={`w-2 h-2 rounded-full mr-2 ${getActivityColor(
                    activity.type
                  )}`}
                />
                <p className="text-gray-700 dark:text-gray-200 text-sm flex-grow mr-2 line-clamp-1">
                  {activity.message}
                </p>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {getRelativeTime(activity.time)}
                </span>
              </div>
            ))
          ) : (
            <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                No recent activities found
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
