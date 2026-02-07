import React, { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { toursApi } from "../lib/api-client";
import { useToast } from "../contexts/ToastContext";
import {
  CalendarDays,
  Plus,
  MapPin,
  Coffee,
  Hotel,
  Car,
  Trash2,
  Edit3,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  Navigation2,
  Clock,
} from "lucide-react";

const TourItineraryList = () => {
  const navigate = useNavigate();
  const { tourId } = useParams();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [tour, setTour] = useState(null);
  const [itinerary, setItinerary] = useState([]);
  const [viewMode, setViewMode] = useState("list");
  const [expandedDays, setExpandedDays] = useState({});
  const API_BASE = import.meta.env.VITE_API_IMG_URL;
  console.log(tour, itinerary);

  useEffect(() => {
    if (tourId) {
      loadData();
    } else {
      showToast("Tour ID not found", "error");
      navigate("/tour-packages");
    }
  }, [tourId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const tourData = await toursApi.getPackageById(tourId);
      setTour(tourData);

      const itineraryData = await toursApi.getTourItinerary(tourId);

      const sortedItinerary = itineraryData.sort(
        (a, b) => a.day_number - b.day_number,
      );

      setItinerary(sortedItinerary);
      // Auto-expand the first day
      if (sortedItinerary.length > 0) {
        setExpandedDays({ [sortedItinerary[0].id]: true });
      }
    } catch (error) {
      showToast("Error loading itinerary", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (id) => {
    setExpandedDays((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDelete = async (dayId) => {
    if (window.confirm("Delete this day from the itinerary?")) {
      try {
        await toursApi.deleteItineraryDay(dayId);

        setItinerary((prev) => prev.filter((d) => d.id !== dayId));
        showToast("Day removed", "success");
        loadData();
        setExpandedDays((prev) => {
          const copy = { ...prev };
          delete copy[dayId];
          return copy;
        });
      } catch (error) {
        showToast("Error deleting day", "error");
      }
    }
  };

  if (loading && !tour) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-orange-100 border-t-orange-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto p-4 md:p-6 space-y-8 ">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-orange-600 font-bold uppercase tracking-widest text-xs">
            <Navigation2 size={14} fill="currentColor" />
            Tour Planning
          </div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
            {tour?.name}
          </h1>
          <div className="flex items-center gap-4 text-sm font-medium text-gray-500">
            <span className="flex items-center gap-1.5">
              <Clock size={16} /> {tour?.duration_days}D /{" "}
              {tour?.duration_nights}N
            </span>
            <span className="h-1 w-1 rounded-full bg-gray-300"></span>
            <span>{itinerary.length} Milestones Added</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all ${viewMode === "list" ? "bg-white dark:bg-gray-700 shadow-sm text-orange-600" : "text-gray-400"}`}
            >
              <List size={18} />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${viewMode === "grid" ? "bg-white dark:bg-gray-700 shadow-sm text-orange-600" : "text-gray-400"}`}
            >
              <LayoutGrid size={18} />
            </button>
          </div>
          <Link
            to={`/tour-packages/${tourId}/itinerary/create`}
            className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-orange-100 dark:shadow-none transition-all active:scale-95"
          >
            <Plus size={20} />
            <span>Add Day</span>
          </Link>
        </div>
      </div>

      {/* CONTENT */}
      {itinerary.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 dark:bg-gray-900/40 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-800">
          <CalendarDays size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-bold text-gray-600">
            The itinerary is empty
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            Start building the journey by adding Day 1.
          </p>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 gap-6"
              : "relative space-y-0"
          }
        >
          {/* Vertical line for List View */}
          {viewMode === "list" && (
            <div className="absolute left-6 md:left-8 top-4 bottom-4 w-0.5 bg-gradient-to-b from-orange-500 via-gray-200 to-transparent dark:via-gray-700 pointer-events-none"></div>
          )}

          {itinerary.map((day, index) =>
            viewMode === "list" ? (
              <ItineraryListRow
                key={day.id}
                day={day}
                tourId={tourId}
                isExpanded={expandedDays[day.id]}
                onToggle={() => toggleDay(day.id)}
                onDelete={handleDelete}
                API_BASE={API_BASE}
              />
            ) : (
              <ItineraryGridCard
                key={day.id}
                day={day}
                tourId={tourId}
                onDelete={handleDelete}
              />
            ),
          )}
        </div>
      )}
    </div>
  );
};

/* --- LIST VIEW ROW --- */
const ItineraryListRow = ({
  day,
  tourId,
  isExpanded,
  onToggle,
  onDelete,
  API_BASE,
}) => (
  <div className="relative pl-14 md:pl-20 pb-8 group">
    {/* Day Bullet */}
    <div
      className={`absolute left-0 w-12 h-12 md:w-16 md:h-16 flex items-center justify-center rounded-2xl border-4 border-white dark:border-gray-900 shadow-md transition-all duration-300 z-10 
      ${isExpanded ? "bg-orange-600 text-white scale-110" : "bg-gray-100 dark:bg-gray-800 text-gray-400"}`}
    >
      <div className="text-center">
        <p className="text-[10px] font-black uppercase leading-none mb-1">
          Day
        </p>
        <p className="text-lg font-black leading-none">{day.day_number}</p>
      </div>
    </div>

    {/* Card */}
    <div
      className={`bg-white dark:bg-gray-800 border transition-all duration-300 ${isExpanded ? "border-orange-200 dark:border-orange-900/50 rounded-2xl shadow-xl" : "border-gray-100 dark:border-gray-700 rounded-xl hover:border-gray-300 shadow-sm"}`}
    >
      <div
        className="p-4 md:p-6 cursor-pointer flex items-center justify-between"
        onClick={onToggle}
      >
        <div className="space-y-1">
          <h3
            className={`text-lg font-black transition-colors ${isExpanded ? "text-orange-600" : "text-gray-800 dark:text-gray-200"}`}
          >
            {day.title}
          </h3>
          {day.images?.length > 0 && (
            <img
              src={`${API_BASE}${day.images[0].url}`}
              alt=""
              className="w-full h-40 object-cover rounded-2xl mb-4"
            />
          )}
          <div className="flex flex-wrap gap-3">
            {day.accommodation_type && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <Hotel size={12} /> {day.accommodation_type}
              </span>
            )}
            {day.meal_plan && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <Coffee size={12} /> {day.meal_plan}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-gray-300 group-hover:text-orange-500 transition-colors">
            {isExpanded ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="px-6 pb-6 pt-2 space-y-4 animate-in slide-in-from-top-2">
          <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed font-medium">
            {day.description}
          </p>

          {day.images?.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4">
              {Array.isArray(day.images) &&
                day.images.map((img) => (
                  <img
                    key={img.url}
                    src={`${API_BASE}${img.url}`}
                    alt=""
                    className="aspect-video object-cover rounded-xl border"
                  />
                ))}
            </div>
          )}
          {day.activities?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {day.activities.map((act, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 text-[11px] font-bold rounded-lg border border-orange-100 dark:border-orange-900/30"
                >
                  {act}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-6 border-t border-gray-50 dark:border-gray-700">
            <div className="flex items-center gap-4 text-[11px] font-black text-gray-400 uppercase">
              <span className="flex items-center gap-1">
                <Car size={14} /> {day.distance_covered || "0 km"}
              </span>
            </div>
            <div className="flex gap-2">
              <Link
                to={`/tour-packages/${tourId}/itinerary/${day.id}/edit`}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
              >
                <Edit3 size={18} />
              </Link>
              <button
                onClick={() => onDelete(day.id)}
                className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
);

/* --- GRID VIEW CARD --- */
const ItineraryGridCard = ({ day, tourId, onDelete }) => (
  <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all group">
    <div className="flex justify-between items-start mb-4">
      <div className="w-10 h-10 bg-orange-600 text-white rounded-xl flex items-center justify-center font-black text-lg shadow-lg shadow-orange-200 dark:shadow-none">
        {day.day_number}
      </div>
      <div className="flex gap-1">
        <Link
          to={`/tour-packages/${tourId}/itinerary/${day.id}/edit`}
          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
        >
          <Edit3 size={18} />
        </Link>
        <button
          onClick={() => onDelete(day.id)}
          className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
    <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">
      {day.title}
    </h3>
    <p className="text-sm text-gray-500 line-clamp-3 mb-6 font-medium leading-relaxed">
      {day.description}
    </p>
    <div className="flex flex-wrap gap-2">
      {day.meal_plan && (
        <span className="bg-gray-50 dark:bg-gray-900 px-2 py-1 rounded text-[10px] font-bold text-gray-500 uppercase tracking-widest">
          {day.meal_plan}
        </span>
      )}
      {day.accommodation_type && (
        <span className="bg-gray-50 dark:bg-gray-900 px-2 py-1 rounded text-[10px] font-bold text-gray-500 uppercase tracking-widest">
          {day.accommodation_type}
        </span>
      )}
    </div>
  </div>
);

export default TourItineraryList;
