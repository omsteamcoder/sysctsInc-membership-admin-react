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
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        className={`w-full px-3 py-2 border rounded-lg shadow-sm resize-none focus:ring-2 focus:ring-green-500 focus:border-transparent ${
          error
            ? "border-red-300 dark:border-red-600"
            : "border-gray-300 dark:border-gray-600"
        } bg-white dark:bg-gray-700 text-gray-900 dark:text-white`}
      />

      <div className="flex justify-between mt-1 min-h-[20px]">
        {error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : (
          <span />
        )}

        {maxLength && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {value?.length || 0}/{maxLength}
          </p>
        )}
      </div>
    </div>
  );
};

export default TextArea;
