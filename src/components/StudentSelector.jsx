// components/StudentSelector.jsx
import { useState, useMemo } from "react";

const StudentSelector = ({ students, selectedStudents, onSelectionChange }) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredStudents = useMemo(() => {
    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [students, searchTerm]);
  console.log(students);

  const toggleStudent = (student) => {
    const isSelected = selectedStudents.some((s) => s.id === student.id);
    if (isSelected) {
      onSelectionChange(selectedStudents.filter((s) => s.id !== student.id));
    } else {
      onSelectionChange([...selectedStudents, student]);
    }
  };

  const toggleAll = () => {
    if (selectedStudents.length === filteredStudents.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(filteredStudents);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          Select Students
        </h3>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {selectedStudents.length} of {students.length} selected
        </div>
      </div>

      <div className="flex space-x-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search students by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <button
          onClick={toggleAll}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          {selectedStudents.length === filteredStudents.length
            ? "Deselect All"
            : "Select All"}
        </button>
      </div>

      <div className="border border-gray-200 dark:border-gray-600 rounded-lg divide-y divide-gray-200 dark:divide-gray-600 max-h-96 overflow-y-auto">
        {filteredStudents.map((student) => (
          <div
            key={student.id}
            className={`p-4 flex items-center space-x-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${
              selectedStudents.some((s) => s.id === student.id)
                ? "bg-green-50 dark:bg-green-900/20 border-l-4 border-l-green-500"
                : ""
            }`}
            onClick={() => toggleStudent(student)}
          >
            <input
              type="checkbox"
              checked={selectedStudents.some((s) => s.id === student.id)}
              onChange={() => toggleStudent(student)}
              className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
            />

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {student.name}
                </p>
                {!student.hasPassword && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Needs Password
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {student.email}
              </p>
            </div>
          </div>
        ))}
      </div>

      {filteredStudents.length === 0 && (
        <div className="text-center py-8">
          <svg
            className="mx-auto h-8 w-8 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            No students found matching your search.
          </p>
        </div>
      )}
    </div>
  );
};

export default StudentSelector;
