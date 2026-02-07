import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toursApi } from "../lib/api-client";
import { useToast } from "../contexts/ToastContext";
import TextInput from "../components/form/TextInput";
import DateTimePicker from "../components/form/DateTimePicker";
import { useParams } from "react-router-dom";

const TourDepartureList = ({ tourId: propTourId }) => {
  const { id: paramTourId } = useParams();
  const tourIdFromParams = parseInt(paramTourId, 10);
  const tourId = propTourId || tourIdFromParams;

  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [departures, setDepartures] = useState([]);
  const [tour, setTour] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    from_date: "",
    to_date: "",
    is_active: "",
  });

  useEffect(() => {
    if (tourId) {
      loadTour();
      loadDepartures();
    }
  }, [tourId, filters]);

  const loadTour = async () => {
    try {
      const data = await toursApi.getPackageById(tourId);
      setTour(data);
    } catch (error) {
      showToast("Error loading tour", "error");
    }
  };

  const loadDepartures = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.from_date) params.from_date = filters.from_date;
      if (filters.to_date) params.to_date = filters.to_date;
      if (filters.is_active) params.is_active = filters.is_active === "true";

      const data = await toursApi.getDepartures(tourId, params);
      setDepartures(data);
    } catch (error) {
      showToast("Error loading departures", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleActive = async (id, currentStatus) => {
    try {
      await toursApi.toggleDepartureActive(id);
      showToast(
        `Departure ${currentStatus ? "deactivated" : "activated"}`,
        "success",
      );
      loadDepartures();
    } catch (error) {
      showToast("Error updating departure status", "error");
    }
  };

  const handleDelete = async (id) => {
    if (
      window.confirm(
        "Are you sure you want to delete this departure? This will cancel all associated bookings.",
      )
    ) {
      try {
        await toursApi.deleteDeparture(id);
        showToast("Departure deleted successfully", "success");
        loadDepartures();
      } catch (error) {
        showToast("Error deleting departure", "error");
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const calculateAvailableSeats = (departure) => {
    return departure.seats_available - departure.seats_booked;
  };

  if (loading && !tour) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            Departures for {tour?.name}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage departure dates and availability
          </p>
        </div>
        <Link
          to={`/tour-packages/${tourId}/departures/create`}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          + Add Departure
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <TextInput
              label="Search"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by special notes"
            />
          </div>

          <div>
            <DateTimePicker
              label="From Date"
              name="from_date"
              value={filters.from_date}
              onChange={handleFilterChange}
              type="date"
            />
          </div>

          <div>
            <DateTimePicker
              label="To Date"
              name="to_date"
              value={filters.to_date}
              onChange={handleFilterChange}
              type="date"
            />
          </div>
        </div>
      </div>

      {/* Departures Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                  Departure Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                  Seats
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                  Cut-off Days
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </td>
                </tr>
              ) : departures.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    No departures found. Add your first departure.
                  </td>
                </tr>
              ) : (
                departures.map((departure) => (
                  <tr
                    key={departure.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatDate(departure.departure_date)}
                      </div>
                      <div className="text-sm text-gray-500">
                        to {formatDate(departure.end_date)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {Math.ceil(
                          (new Date(departure.end_date) -
                            new Date(departure.departure_date)) /
                            (1000 * 60 * 60 * 24),
                        )}{" "}
                        days
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {calculateAvailableSeats(departure)} /{" "}
                        {departure.seats_available} available
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{
                            width: `${(departure.seats_booked / departure.seats_available) * 100}%`,
                          }}
                        ></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {departure.cut_off_days} days before
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          departure.is_active
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {departure.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() =>
                            handleToggleActive(
                              departure.id,
                              departure.is_active,
                            )
                          }
                          className={`text-sm px-3 py-1 rounded ${
                            departure.is_active
                              ? "bg-red-100 text-red-700 hover:bg-red-200"
                              : "bg-green-100 text-green-700 hover:bg-green-200"
                          }`}
                        >
                          {departure.is_active ? "Deactivate" : "Activate"}
                        </button>
                        <Link
                          to={`/tour-packages/${tourId}/departures/${departure.id}/edit`}
                          className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(departure.id)}
                          className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TourDepartureList;
