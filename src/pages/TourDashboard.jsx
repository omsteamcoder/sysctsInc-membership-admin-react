import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toursApi, dashboardApi } from '../lib/api-client';
import { useToast } from '../contexts/ToastContext';

const TourDashboard = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState({
    active_tours: 0,
    active_categories: 0,
    active_destinations: 0,
    confirmed_bookings: 0,
    completed_bookings: 0,
    total_revenue: 0,
    recent_bookings: []
  });
  const [loading, setLoading] = useState(true);
  const [quickActions] = useState([
    { label: 'Create New Tour', path: '/tours/create', icon: '🚌', color: 'bg-blue-500' },
    { label: 'Add Category', path: '/tour-categories/create', icon: '📁', color: 'bg-green-500' },
    { label: 'Manage Bookings', path: '/tour-bookings', icon: '📋', color: 'bg-purple-500' },
    { label: 'View Destinations', path: '/tour-destinations', icon: '📍', color: 'bg-yellow-500' }
  ]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const tourStats = await toursApi.getTourStats();
      const bookings = await toursApi.getUserBookings({ limit: 5 });
      
      setStats({
        ...tourStats.stats,
        recent_bookings: bookings.slice(0, 5)
      });
    } catch (error) {
      showToast('Error loading dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
    );
  }

  return (
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Tour Management Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">Overview of your tour operations</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Active Tours</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-white">{stats.active_tours}</p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                <span className="text-2xl">🚌</span>
              </div>
            </div>
            <div className="mt-4">
              <Link to="/tours" className="text-blue-600 hover:text-blue-800 text-sm">
                View all tours →
              </Link>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Active Bookings</p>
                <p className="text-3xl font-bold text-green-600">{stats.confirmed_bookings}</p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
                <span className="text-2xl">📋</span>
              </div>
            </div>
            <div className="mt-4">
              <Link to="/tour-bookings" className="text-green-600 hover:text-green-800 text-sm">
                Manage bookings →
              </Link>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Revenue</p>
                <p className="text-3xl font-bold text-purple-600">{formatCurrency(stats.total_revenue)}</p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-full">
                <span className="text-2xl">💰</span>
              </div>
            </div>
            <div className="mt-4">
              <Link to="/tour-bookings" className="text-purple-600 hover:text-purple-800 text-sm">
                View revenue →
              </Link>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Destinations</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.active_destinations}</p>
              </div>
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-full">
                <span className="text-2xl">📍</span>
              </div>
            </div>
            <div className="mt-4">
              <Link to="/tour-destinations" className="text-yellow-600 hover:text-yellow-800 text-sm">
                Manage destinations →
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                to={action.path}
                className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition"
              >
                <div className={`${action.color} p-3 rounded-full mr-4`}>
                  <span className="text-xl">{action.icon}</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-800 dark:text-white">{action.label}</h3>
                  <p className="text-sm text-gray-500">Click to navigate</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Recent Bookings</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Booking ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Tour
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {stats.recent_bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {booking.booking_reference}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {booking.tour_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(booking.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {formatCurrency(booking.final_amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        booking.booking_status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                        booking.booking_status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {booking.booking_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <Link to="/tour-bookings" className="text-blue-600 hover:text-blue-800">
              View all bookings →
            </Link>
          </div>
        </div>
      </div>
  );
};

export default TourDashboard;