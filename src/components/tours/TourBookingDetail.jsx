import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { toursApi } from "../../lib/api-client";
import { useToast } from "../../contexts/ToastContext";

const TourBookingDetail = () => {
  const { id } = useParams();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [participants, setParticipants] = useState([]);

  useEffect(() => {
    loadBooking();
  }, [id]);

  const loadBooking = async () => {
    try {
      setLoading(true);
      // Should have a proper endpoint
      const bookingData = await toursApi.getBookingById(id);
      setBooking(bookingData);

      // Load participants
      const participantsData = await toursApi.getBookingParticipants(id);
      setParticipants(participantsData);
    } catch (error) {
      showToast("Error loading booking", "error");
    } finally {
      setLoading(false);
    }
  };
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-green-100 text-green-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      case "COMPLETED":
        return "bg-blue-100 text-blue-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          Booking not found
        </h3>
        <Link to="/tour-bookings" className="text-blue-600 hover:text-blue-800">
          Back to bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            Booking #{booking.booking_reference}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {formatDate(booking.created_at)}
          </p>
        </div>
        <div className="flex space-x-2">
          <Link
            to="/tour-bookings"
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Back
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Booking Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Booking Info Card */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
              Booking Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Booking Reference</p>
                <p className="font-medium text-gray-800 dark:text-white">
                  {booking.booking_reference}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <span
                  className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.booking_status)}`}
                >
                  {booking.booking_status}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Amount</p>
                <p className="font-medium text-gray-800 dark:text-white">
                  {formatCurrency(booking.final_amount)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Payment Status</p>
                <span
                  className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    booking.payment_status === "PAID"
                      ? "bg-green-100 text-green-800"
                      : booking.payment_status === "PENDING"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                  }`}
                >
                  {booking.payment_status}
                </span>
              </div>
            </div>
          </div>

          {/* Tour Details Card */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
              Tour Details
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Tour Name</p>
                <p className="font-medium text-gray-800 dark:text-white">
                  {booking.tour_name}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Departure Date</p>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {formatDate(booking.departure_date)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">End Date</p>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {formatDate(booking.end_date)}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Participants</p>
                <p className="font-medium text-gray-800 dark:text-white">
                  {booking.total_participants} person(s)
                </p>
              </div>
            </div>
          </div>

          {/* Customer Details Card */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
              Customer Information
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Customer ID</p>
                <p className="font-medium text-gray-800 dark:text-white">
                  User #{booking.user_id}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Contact Email</p>
                <p className="font-medium text-gray-800 dark:text-white">
                  {booking.customer_email || "Not provided"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Contact Phone</p>
                <p className="font-medium text-gray-800 dark:text-white">
                  {booking.customer_phone || "Not provided"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Actions & Timeline */}
        <div className="space-y-6">
          {/* Actions Card */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
              Actions
            </h2>
            <div className="space-y-3">
              <button className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                Confirm Booking
              </button>
              <button className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
                Cancel Booking
              </button>
              <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                Send Invoice
              </button>
              <button className="w-full px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition">
                Send Reminder
              </button>
            </div>
          </div>

          {/* Timeline Card */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
              Timeline
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Booking Created</p>
                <p className="text-sm text-gray-800 dark:text-white">
                  {formatDate(booking.created_at)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Last Updated</p>
                <p className="text-sm text-gray-800 dark:text-white">
                  {booking.updated_at
                    ? formatDate(booking.updated_at)
                    : "Never"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TourBookingDetail;
