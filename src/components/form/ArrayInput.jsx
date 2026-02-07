import { useState } from "react";
import TextInput from "./TextInput";
import { Plus, X } from "lucide-react";

const ArrayInput = ({ label, values = [], onChange, placeholder }) => {
  const [input, setInput] = useState("");

  const handleAdd = () => {
    if (input.trim()) {
      onChange([...values, input.trim()]);
      setInput("");
    }
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
        {label}
      </label>
      <div className="flex gap-2 mb-3">
        <TextInput
          value={input}
          onChange={setInput}
          onKeyDown={(e) =>
            e.key === "Enter" && (e.preventDefault(), handleAdd())
          }
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={handleAdd}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200 dark:shadow-none flex items-center justify-center"
        >
          <Plus size={20} />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {values.map((item, index) => (
          <div
            key={index}
            className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-1.5 rounded-lg shadow-sm animate-in zoom-in-95 duration-200"
          >
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
              {item}
            </span>
            <button
              type="button"
              onClick={() => onChange(values.filter((_, i) => i !== index))}
              className="text-gray-400 hover:text-rose-500 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ArrayInput;
