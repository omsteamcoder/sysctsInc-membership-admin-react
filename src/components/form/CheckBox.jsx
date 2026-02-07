const Checkbox = ({ label, checked, onChange, name }) => (
  <label className="group flex items-center space-x-3 cursor-pointer select-none">
    <div className={`
      w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200
      ${checked 
        ? 'bg-indigo-600 border-indigo-600 shadow-lg shadow-indigo-200 dark:shadow-none' 
        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 group-hover:border-indigo-300'}
    `}>
      {checked && (
        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )}
    </div>
    <input
      type="checkbox"
      name={name}
      checked={checked}
      onChange={onChange}
      className="hidden"
    />
    {label && <span className="text-sm font-bold text-gray-600 dark:text-gray-300">{label}</span>}
  </label>
);

export default Checkbox;