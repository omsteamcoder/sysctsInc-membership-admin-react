import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toursApi } from "../../lib/api-client";
import { useToast } from "../../contexts/ToastContext";
import TextInput from "../form/TextInput";
import NumberInput from "../form/NumberInput";
import TextArea from "../form/TextArea";
import DateTimePicker from "../form/DateTimePicker";
import ConfirmModal from "../common/ConfirmModal";

const TourDepartureForm = ({ onSuccess }) => {
  const navigate = useNavigate();
  const { tourId, departureId } = useParams();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [tour, setTour] = useState(null);

  const [formData, setFormData] = useState({
    departure_date: "",
    end_date: "",
    seats_available: 20,
    seats_booked: 0,
    cut_off_days: 7,
    special_notes: "",
    is_active: true,
  });

  useEffect(() => {
    if (tourId) {
      loadTour();
    }
    if (departureId) {
      loadDeparture();
    }
  }, [tourId, departureId]);

  const loadTour = async () => {
    try {
      const data = await toursApi.getPackageById(tourId);
      setTour(data);
    } catch (error) {
      showToast("Error loading tour", "error");
      navigate(`/tour-packages/${tourId}/departures`);
    }
  };

  const loadDeparture = async () => {
    try {
      setLoading(true);
      const departures = await toursApi.getTourDepartures(tourId);
      const departure = departures.find((d) => d.id === parseInt(departureId));
      if (departure) {
        setFormData({
          ...departure,
          departure_date: departure.departure_date.split("T")[0],
          end_date: departure.end_date.split("T")[0],
        });
      } else {
        throw new Error("Departure not found");
      }
    } catch (error) {
      showToast("Error loading departure", "error");
      navigate(`/tour-packages/${tourId}/departures`);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleDateChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Auto-calculate end date if departure date is after current end date
    if (
      name === "departure_date" &&
      formData.end_date &&
      new Date(value) > new Date(formData.end_date)
    ) {
      const departureDate = new Date(value);
      const duration = tour?.duration_days || 1;
      const endDate = new Date(departureDate);
      endDate.setDate(endDate.getDate() + duration);
      setFormData((prev) => ({
        ...prev,
        end_date: endDate.toISOString().split("T")[0],
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (departureId) {
        await toursApi.updateDeparture(departureId, formData);
        showToast("Departure updated successfully!", "success");
      } else {
        await toursApi.createDeparture(tourId, formData);
        showToast("Departure created successfully!", "success");
      }

      if (onSuccess) {
        onSuccess();
      } else {
        navigate(`/tour-packages/${tourId}/departures`);
      }
    } catch (error) {
      showToast(error.message || "Error saving departure", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await toursApi.deleteDeparture(departureId);
      showToast("Departure deleted successfully!", "success");
      navigate(`/tour-packages/${tourId}/departures`);
    } catch (error) {
      showToast(error.message || "Error deleting departure", "error");
    }
    setShowModal(false);
  };

  const calculateDuration = () => {
    if (formData.departure_date && formData.end_date) {
      const start = new Date(formData.departure_date);
      const end = new Date(formData.end_date);
      const diffTime = Math.abs(end - start);
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    return 0;
  };

  if (loading && departureId) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              {departureId ? "Edit Departure" : "Add New Departure"}
            </h1>
            {tour && (
              <p className="text-gray-600 dark:text-gray-400">
                For tour: {tour.name}
              </p>
            )}
          </div>
          {departureId && (
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Delete
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <DateTimePicker
              label="Departure Date"
              name="departure_date"
              value={formData.departure_date}
              onChange={(value) => handleDateChange("departure_date", value)}
              required
              min={new Date().toISOString().split("T")[0]}
            />

            <DateTimePicker
              label="End Date"
              name="end_date"
              value={formData.end_date}
              onChange={(value) => handleDateChange("end_date", value)}
              required
              min={
                formData.departure_date ||
                new Date().toISOString().split("T")[0]
              }
            />

            <div className="md:col-span-2">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  Duration: {calculateDuration()} days
                  {tour && ` (Tour default: ${tour.duration_days} days)`}
                </p>
              </div>
            </div>

            <NumberInput
              label="Total Seats Available"
              name="seats_available"
              value={formData.seats_available}
              onChange={handleChange}
              min={1}
              required
            />

            <NumberInput
              label="Cut-off Days"
              name="cut_off_days"
              value={formData.cut_off_days}
              onChange={handleChange}
              min={1}
              helpText="Days before departure when booking closes"
            />
          </div>

          <TextArea
            label="Special Notes"
            name="special_notes"
            value={formData.special_notes}
            onChange={handleChange}
            rows={3}
            placeholder="Any special notes for this departure"
          />

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="is_active"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="rounded"
            />
            <label
              htmlFor="is_active"
              className="text-sm text-gray-700 dark:text-gray-300"
            >
              Departure is active (available for booking)
            </label>
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={() => navigate(`/tour-packages/${tourId}/departures`)}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? "Saving..." : departureId ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>

      <ConfirmModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleDelete}
        title="Delete Departure"
        message="Are you sure you want to delete this departure? This will cancel all associated bookings."
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
};

export default TourDepartureForm;
