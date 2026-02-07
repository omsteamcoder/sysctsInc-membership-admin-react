const TextArea = ({
  label,
  value,
  onChange,
  error,
  required,
  placeholder,
  rows = 4,
  maxLength,
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        className={`
          w-full px-4 py-3 rounded-2xl border transition-all duration-200 outline-none resize-none
          bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
          ${
            error
              ? "border-rose-500 ring-4 ring-rose-500/10"
              : "border-gray-200 dark:border-gray-700 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          }
        `}
      />

      <div className="flex justify-between mt-1.5">
        {error ? (
          <p className="text-xs font-medium text-rose-500">{error}</p>
        ) : (
          <span />
        )}

        {maxLength && (
          <p
            className={`text-[10px] font-bold uppercase tracking-wider ${value?.length >= maxLength ? "text-rose-500" : "text-gray-400"}`}
          >
            {value?.length || 0} / {maxLength}
          </p>
        )}
      </div>
    </div>
  );
};

export default TextArea;
