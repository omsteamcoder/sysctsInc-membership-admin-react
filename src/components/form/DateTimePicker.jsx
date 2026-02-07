import { useState, useEffect } from "react";
import { Calendar, Clock, CheckCircle2 } from "lucide-react";

const DateTimePicker = ({ label, value, onChange, error, required }) => {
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
    const iso = `${d}T${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
    onChange(iso);
  };

  useEffect(() => setLocal(parseValue(value)), [value]);

  return (
    <div className="w-full">
      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>

      <div className="flex flex-col md:flex-row gap-3">
        {/* Date Section */}
        <div className="flex-[1.5] relative group">
          <Calendar
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors"
            size={18}
          />
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setLocal((p) => ({ ...p, date: e.target.value }));
              emitChange(e.target.value, time, period);
            }}
            className={`w-full pl-12 pr-4 py-2.5 bg-white dark:bg-gray-800 border rounded-xl outline-none transition-all ${error ? "border-rose-500 ring-4 ring-rose-500/10" : "border-gray-200 dark:border-gray-700 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"}`}
          />
        </div>

        {/* Time Section */}
        <div className="flex-1 flex items-center gap-2 p-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus-within:ring-4 focus-within:ring-indigo-500/10 focus-within:border-indigo-500 transition-all">
          <Clock className="ml-2 text-gray-400" size={18} />
          <input
            type="time"
            value={time}
            onChange={(e) => {
              setLocal((p) => ({ ...p, time: e.target.value }));
              emitChange(date, e.target.value, period);
            }}
            className="flex-1 bg-transparent border-none outline-none text-gray-900 dark:text-white text-sm"
          />
          <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-0.5">
            {["AM", "PM"].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setLocal((prev) => ({ ...prev, period: p }));
                  emitChange(date, time, p);
                }}
                className={`px-3 py-1 text-[10px] font-black rounded-md transition-all ${period === p ? "bg-indigo-600 text-white shadow-md" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-2 min-h-[20px]">
        {error ? (
          <p className="text-xs font-medium text-rose-500">{error}</p>
        ) : (
          <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-tighter italic">
            {date && (
              <>
                <CheckCircle2 size={12} /> Selected:{" "}
                {new Date(`${date}T${time}`).toLocaleDateString()} at {time}{" "}
                {period}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DateTimePicker;
