import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, X, Check, Search } from "lucide-react";

const Select = ({
  label,
  value,
  onChange,
  options,
  error,
  required,
  placeholder,
  isMulti = false,
  closeOnSelect = false,
  disabled = false,
  searchable = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOptions, setSelectedOptions] = useState([]);
  const wrapperRef = useRef(null);

  const filteredOptions =
    searchable && searchTerm
      ? options.filter((opt) =>
          opt.label.toLowerCase().includes(searchTerm.toLowerCase()),
        )
      : options;

  useEffect(() => {
    if (isMulti) {
      setSelectedOptions(
        Array.isArray(value)
          ? options.filter((opt) => value.includes(opt.value))
          : [],
      );
    }
  }, [value, options, isMulti]);

  useEffect(() => {
    const handleClickOutside = (e) =>
      wrapperRef.current &&
      !wrapperRef.current.contains(e.target) &&
      setIsOpen(false);
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    if (disabled) return;
    if (isMulti) {
      const exists = selectedOptions.some(
        (item) => item.value === option.value,
      );
      const newSelected = exists
        ? selectedOptions.filter((i) => i.value !== option.value)
        : [...selectedOptions, option];
      setSelectedOptions(newSelected);
      onChange(newSelected.map((i) => i.value));
      if (closeOnSelect) setIsOpen(false);
    } else {
      onChange(option.value);
      setIsOpen(false);
      setSearchTerm("");
    }
  };

  return (
    <div className="relative w-full" ref={wrapperRef}>
      {label && (
        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`
          min-h-[46px] w-full px-3 py-1.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all duration-200
          ${disabled ? "bg-gray-50 dark:bg-gray-900 cursor-not-allowed opacity-60" : "bg-white dark:bg-gray-800"}
          ${error ? "border-rose-500 ring-4 ring-rose-500/10" : isOpen ? "border-indigo-500 ring-4 ring-indigo-500/10" : "border-gray-200 dark:border-gray-700"}
        `}
      >
        <div className="flex flex-wrap gap-1.5 items-center">
          {isMulti ? (
            selectedOptions.length > 0 ? (
              selectedOptions.map((opt) => (
                <span
                  key={opt.value}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold rounded-lg border border-indigo-100 dark:border-indigo-800"
                >
                  {opt.label}
                  <X
                    size={12}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelect(opt);
                    }}
                  />
                </span>
              ))
            ) : (
              <span className="text-gray-400 ml-1">
                {placeholder || "Choose items..."}
              </span>
            )
          ) : (
            <span
              className={`ml-1 ${value ? "text-gray-900 dark:text-gray-100 font-medium" : "text-gray-400"}`}
            >
              {options.find((opt) => opt.value === value)?.label ||
                placeholder ||
                "Select..."}
            </span>
          )}
        </div>
        <ChevronDown
          size={18}
          className={`text-gray-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          {searchable && (
            <div className="p-2 border-b dark:border-gray-700 flex items-center gap-2 px-3">
              <Search size={14} className="text-gray-400" />
              <input
                autoFocus
                className="w-full py-2 bg-transparent outline-none text-sm dark:text-white"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          )}
          <div className="max-h-60 overflow-y-auto p-1.5 custom-scrollbar">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const selected = isMulti
                  ? selectedOptions.some((i) => i.value === opt.value)
                  : value === opt.value;
                return (
                  <div
                    key={opt.value}
                    onClick={() => handleSelect(opt)}
                    className={`
                    px-3 py-2.5 rounded-lg cursor-pointer flex items-center justify-between text-sm transition-colors
                    ${selected ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 font-bold" : "hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-300"}
                  `}
                  >
                    {opt.label}
                    {selected && <Check size={14} />}
                  </div>
                );
              })
            ) : (
              <div className="p-4 text-center text-xs text-gray-400 font-bold uppercase italic">
                No Results
              </div>
            )}
          </div>
        </div>
      )}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-rose-500">{error}</p>
      )}
    </div>
  );
};

export default Select;
