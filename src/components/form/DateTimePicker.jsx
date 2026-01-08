import { useState, useEffect } from "react";

const DateTimePicker = ({ label, value, onChange, error, required }) => {
  // Parse incoming ISO "YYYY-MM-DDTHH:mm"
  const parseValue = (v) => {
    if (!v) return { date: "", time: "12:00", period: "AM" };

    const [date, time24] = v.split("T");
    let [hour, minute] = time24.split(":");
    hour = parseInt(hour, 10);

    const period = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;

    return {
      date,
      time: `${hour12.toString().padStart(2, "0")}:${minute}`,
      period,
    };
  };

  const [{ date, time, period }, setLocal] = useState(parseValue(value));

  const emitChange = (d, t, p) => {
    if (!d) return onChange("");

    let [h, m] = t.split(":").map((n) => parseInt(n, 10));

    if (p === "PM" && h !== 12) h += 12;
    if (p === "AM" && h === 12) h = 0;

    const hh = h.toString().padStart(2, "0");
    const mm = m.toString().padStart(2, "0");

    const iso = `${d}T${hh}:${mm}`;

    onChange(iso);
  };

  // Update internal state when `value` from parent changes
  useEffect(() => {
    setLocal(parseValue(value));
  }, [value]);

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <div className="flex flex-col sm:flex-row gap-3">
        {/* Date Section */}
        <div className="flex-1">
          <div className="flex items-center gap-2 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 transition-colors">
            <svg
              className="w-5 h-5 text-gray-400 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <input
              type="date"
              value={date}
              onChange={(e) => {
                const v = e.target.value;
                setLocal((prev) => ({ ...prev, date: v }));
                emitChange(v, time, period);
              }}
              className="w-full bg-transparent border-none outline-none text-gray-700 dark:text-gray-300 placeholder-gray-400"
              placeholder="Select date"
            />
          </div>
        </div>

        {/* Time Section */}
        <div className="flex-1">
          <div className="flex items-center gap-2 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 transition-colors">
            <svg
              className="w-5 h-5 text-gray-400 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <input
              type="time"
              value={time}
              onChange={(e) => {
                const v = e.target.value;
                setLocal((prev) => ({ ...prev, time: v }));
                emitChange(date, v, period);
              }}
              className="flex-1 bg-transparent border-none outline-none text-gray-700 dark:text-gray-300"
            />

            {/* AM/PM Selector */}
            <div className="flex border border-gray-300 dark:border-gray-600 rounded-md overflow-hidden flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  setLocal((prev) => ({ ...prev, period: "AM" }));
                  emitChange(date, time, "AM");
                }}
                className={`px-3 py-1 text-sm font-medium transition-colors ${
                  period === "AM"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-500"
                }`}
              >
                AM
              </button>
              <button
                type="button"
                onClick={() => {
                  setLocal((prev) => ({ ...prev, period: "PM" }));
                  emitChange(date, time, "PM");
                }}
                className={`px-3 py-1 text-sm font-medium transition-colors ${
                  period === "PM"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-500"
                }`}
              >
                PM
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Helper text and error message */}
      <div className="mt-2 min-h-[20px]">
        {error ? (
          <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
            <svg
              className="w-4 h-4 flex-shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            {error}
          </p>
        ) : (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {date && time
              ? `Selected: ${new Date(`${date}T${time}`).toLocaleString()}`
              : "Select date and time"}
          </p>
        )}
      </div>
    </div>
  );
};

export default DateTimePicker;
