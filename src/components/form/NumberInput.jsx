const NumberInput = ({
  label,
  value,
  onChange,
  error,
  required,
  min,
  max,
  step,
  placeholder,
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        max={max}
        step={step}
        className={`
          w-full px-4 py-2.5 rounded-xl border transition-all duration-200 outline-none
          bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
          ${
            error
              ? "border-rose-500 ring-4 ring-rose-500/10"
              : "border-gray-200 dark:border-gray-700 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          }
        `}
        placeholder={placeholder}
      />
      {error && (
        <p className="mt-1.5 text-xs font-medium text-rose-500">{error}</p>
      )}
    </div>
  );
};

export default NumberInput;
