// components/admin/StudentProfileForm.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { studentProfilesApi } from "./../lib/api/studentProfiles";
import { studentsApi } from "./../lib/api/students";
import {
  Save,
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  User,
  Phone,
  MapPin,
  School,
  Calendar,
  Users,
  Star,
  BookOpen,
  Mail,
  Heart,
  PlusCircle,
  XCircle,
} from "lucide-react";

export function StudentProfileForm() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [students, setStudents] = useState([]);

  const [formData, setFormData] = useState({
    student_id: studentId || "",
    first_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "",
    contact_number: "",
    alternate_contact_number: "",
    address: "",
    city: "",
    state: "",
    pincode: "", // MISSING FIELD
    country: "", // MISSING FIELD
    school_name: "",
    board: "",
    class_name: "",
    year_of_passing: "",
    percentage: "", // MISSING FIELD
    subjects: [""], // MISSING FIELD - Array of text
    preferred_course: "", // MISSING FIELD
    target_exam_year: "", // MISSING FIELD
    preferred_batch_timing: "", // MISSING FIELD
    mode_of_study: "", // MISSING FIELD
    previous_attempts: "", // MISSING FIELD
    parent_guardian_name: "", // MISSING FIELD
    parent_guardian_contact: "", // MISSING FIELD
    alternate_email: "", // MISSING FIELD
    hobbies: [""], // MISSING FIELD - Array of text
  });

  // Predefined options
  const genderOptions = ["Male", "Female", "Other"];
  const boardOptions = ["CBSE", "ICSE", "State Board", "International"];
  const modeOfStudyOptions = ["Online", "Offline", "Hybrid"];
  const batchTimingOptions = ["Morning", "Afternoon", "Evening", "Weekend"];

  useEffect(() => {
    fetchStudents();
    if (studentId && studentId !== "new") {
      fetchProfile();
    }
  }, [studentId]);

  const fetchStudents = async () => {
    try {
      const data = await studentsApi.getAll();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching students:", err);
    }
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const profile = await studentProfilesApi.getByStudentId(parseInt(studentId));
      
      if (profile) {
        setFormData({
          student_id: profile.student_id || studentId,
          first_name: profile.first_name || "",
          last_name: profile.last_name || "",
          date_of_birth: profile.date_of_birth || "",
          gender: profile.gender || "",
          contact_number: profile.contact_number || "",
          alternate_contact_number: profile.alternate_contact_number || "",
          address: profile.address || "",
          city: profile.city || "",
          state: profile.state || "",
          pincode: profile.pincode || "", // LOAD FIELD
          country: profile.country || "", // LOAD FIELD
          school_name: profile.school_name || "",
          board: profile.board || "",
          class_name: profile.class_name || "",
          year_of_passing: profile.year_of_passing || "",
          percentage: profile.percentage || "", // LOAD FIELD
          subjects: profile.subjects && profile.subjects.length > 0 ? profile.subjects : [""], // LOAD FIELD
          preferred_course: profile.preferred_course || "", // LOAD FIELD
          target_exam_year: profile.target_exam_year || "", // LOAD FIELD
          preferred_batch_timing: profile.preferred_batch_timing || "", // LOAD FIELD
          mode_of_study: profile.mode_of_study || "", // LOAD FIELD
          previous_attempts: profile.previous_attempts || "", // LOAD FIELD
          parent_guardian_name: profile.parent_guardian_name || "", // LOAD FIELD
          parent_guardian_contact: profile.parent_guardian_contact || "", // LOAD FIELD
          alternate_email: profile.alternate_email || "", // LOAD FIELD
          hobbies: profile.hobbies && profile.hobbies.length > 0 ? profile.hobbies : [""], // LOAD FIELD
        });
      }
    } catch (err) {
      setError("Failed to load student profile");
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleArrayFieldChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayField = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], ""]
    }));
  };

  const removeArrayField = (field, index) => {
    if (formData[field].length > 1) {
      setFormData(prev => ({
        ...prev,
        [field]: prev[field].filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    if (!formData.student_id) {
      setError("Student selection is required");
      setSaving(false);
      return;
    }

    try {
      const submitData = {
        ...formData,
        subjects: formData.subjects.filter(item => item.trim() !== ""),
        hobbies: formData.hobbies.filter(item => item.trim() !== "")
      };

      // Convert number strings to actual numbers where required
      submitData.year_of_passing = submitData.year_of_passing ? parseInt(submitData.year_of_passing, 10) : null;
      submitData.percentage = submitData.percentage ? parseFloat(submitData.percentage) : null;
      submitData.target_exam_year = submitData.target_exam_year ? parseInt(submitData.target_exam_year, 10) : null;
      submitData.previous_attempts = submitData.previous_attempts ? parseInt(submitData.previous_attempts, 10) : 0;
      
      if (studentId && studentId !== "new") {
        await studentProfilesApi.updateById(parseInt(studentId), submitData);
        setSuccess("Student profile updated successfully!");
        setTimeout(() => navigate("/manage-student-profiles"), 2000);
      } else {
        await studentProfilesApi.createOrUpdateById(parseInt(formData.student_id), submitData);
        setSuccess("Student profile created successfully!");
        setTimeout(() => navigate("/manage-student-profiles"), 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save student profile");
      console.error("Error saving profile:", err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-300">Loading profile...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto mb-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate("/manage-student-profiles")}
          className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-300" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-100">
            {studentId && studentId !== "new" ? "Edit Student Profile" : "Create Student Profile"}
          </h1>
          <p className="text-gray-400">
            {studentId && studentId !== "new" 
              ? "Update student profile information" 
              : "Add profile for a student"
            }
          </p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-900/50 border border-green-700 text-green-200 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Student Selection */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-green-400" />
            Student Selection
          </h2>
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Select Student *
            </label>
            <select
              required
              value={formData.student_id}
              onChange={(e) => handleInputChange("student_id", e.target.value)}
              disabled={studentId && studentId !== "new"}
              className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="">Choose a student</option>
              {students.map(student => (
                <option key={student.id} value={student.id}>
                  {student.name} ({student.email})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Personal Information */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">
            Personal Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                First Name *
              </label>
              <input
                required
                type="text"
                value={formData.first_name}
                onChange={(e) => handleInputChange("first_name", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Last Name *
              </label>
              <input
                required
                type="text"
                value={formData.last_name}
                onChange={(e) => handleInputChange("last_name", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Date of Birth
              </label>
              <input
                type="date"
                value={formData.date_of_birth}
                onChange={(e) => handleInputChange("date_of_birth", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Gender
              </label>
              <select
                value={formData.gender}
                onChange={(e) => handleInputChange("gender", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">Select Gender</option>
                {genderOptions.map(gender => (
                  <option key={gender} value={gender}>{gender}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
            <Phone className="w-5 h-5 text-green-400" />
            Contact Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Contact Number
              </label>
              <input
                type="tel"
                value={formData.contact_number}
                onChange={(e) => handleInputChange("contact_number", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Alternate Contact
              </label>
              <input
                type="tel"
                value={formData.alternate_contact_number}
                onChange={(e) => handleInputChange("alternate_contact_number", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Address
              </label>
              <textarea
                value={formData.address}
                onChange={(e) => handleInputChange("address", e.target.value)}
                rows={2}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                City
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => handleInputChange("city", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                State
              </label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => handleInputChange("state", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            {/* ADDED FIELD: Pincode */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Pincode
              </label>
              <input
                type="text"
                value={formData.pincode}
                onChange={(e) => handleInputChange("pincode", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            {/* ADDED FIELD: Country */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Country
              </label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) => handleInputChange("country", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
          </div>
        </div>

        {/* Academic Information */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
            <School className="w-5 h-5 text-green-400" />
            Academic Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                School Name
              </label>
              <input
                type="text"
                value={formData.school_name}
                onChange={(e) => handleInputChange("school_name", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Board
              </label>
              <select
                value={formData.board}
                onChange={(e) => handleInputChange("board", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">Select Board</option>
                {boardOptions.map(board => (
                  <option key={board} value={board}>{board}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Class
              </label>
              <input
                type="text"
                value={formData.class_name}
                onChange={(e) => handleInputChange("class_name", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Year of Passing
              </label>
              <input
                type="number"
                value={formData.year_of_passing}
                onChange={(e) => handleInputChange("year_of_passing", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
             {/* ADDED FIELD: Percentage */}
             <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Percentage (%)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.percentage}
                onChange={(e) => handleInputChange("percentage", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            {/* ADDED FIELD: Subjects */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-200 mb-1 flex items-center gap-1">
                <BookOpen className="w-4 h-4" /> Subjects
              </label>
              <div className="space-y-2">
                {formData.subjects.map((subject, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="e.g., Physics, Maths"
                      value={subject}
                      onChange={(e) => handleArrayFieldChange("subjects", index, e.target.value)}
                      className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    />
                    {formData.subjects.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeArrayField("subjects", index)}
                        className="text-red-500 hover:text-red-400 p-1"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayField("subjects")}
                  className="flex items-center gap-1 text-sm text-green-400 hover:text-green-300 transition-colors"
                >
                  <PlusCircle className="w-4 h-4" /> Add Subject
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Course and Exam Preferences */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-green-400" />
            Course and Exam Preferences
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* ADDED FIELD: Preferred Course */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Preferred Course
              </label>
              <input
                type="text"
                value={formData.preferred_course}
                onChange={(e) => handleInputChange("preferred_course", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            {/* ADDED FIELD: Target Exam Year */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Target Exam Year
              </label>
              <input
                type="number"
                min="2000"
                max="2100"
                value={formData.target_exam_year}
                onChange={(e) => handleInputChange("target_exam_year", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            {/* ADDED FIELD: Preferred Batch Timing */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Preferred Batch Timing
              </label>
              <select
                value={formData.preferred_batch_timing}
                onChange={(e) => handleInputChange("preferred_batch_timing", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">Select Timing</option>
                {batchTimingOptions.map(timing => (
                  <option key={timing} value={timing}>{timing}</option>
                ))}
              </select>
            </div>
            {/* ADDED FIELD: Mode of Study */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Mode of Study
              </label>
              <select
                value={formData.mode_of_study}
                onChange={(e) => handleInputChange("mode_of_study", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">Select Mode</option>
                {modeOfStudyOptions.map(mode => (
                  <option key={mode} value={mode}>{mode}</option>
                ))}
              </select>
            </div>
            {/* ADDED FIELD: Previous Attempts */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Previous Attempts
              </label>
              <input
                type="number"
                min="0"
                value={formData.previous_attempts}
                onChange={(e) => handleInputChange("previous_attempts", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
          </div>
        </div>

        {/* Parent/Guardian Information and Other Details */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-green-400" />
            Guardian & Other Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* ADDED FIELD: Parent/Guardian Name */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Parent/Guardian Name
              </label>
              <input
                type="text"
                value={formData.parent_guardian_name}
                onChange={(e) => handleInputChange("parent_guardian_name", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            {/* ADDED FIELD: Parent/Guardian Contact */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Parent/Guardian Contact
              </label>
              <input
                type="tel"
                value={formData.parent_guardian_contact}
                onChange={(e) => handleInputChange("parent_guardian_contact", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            {/* ADDED FIELD: Alternate Email */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-200 mb-1">
                Alternate Email
              </label>
              <input
                type="email"
                value={formData.alternate_email}
                onChange={(e) => handleInputChange("alternate_email", e.target.value)}
                className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            {/* ADDED FIELD: Hobbies */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-200 mb-1 flex items-center gap-1">
                <Heart className="w-4 h-4" /> Hobbies
              </label>
              <div className="space-y-2">
                {formData.hobbies.map((hobby, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="e.g., Reading, Coding"
                      value={hobby}
                      onChange={(e) => handleArrayFieldChange("hobbies", index, e.target.value)}
                      className="w-full border border-gray-700 bg-gray-800 text-gray-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    />
                    {formData.hobbies.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeArrayField("hobbies", index)}
                        className="text-red-500 hover:text-red-400 p-1"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayField("hobbies")}
                  className="flex items-center gap-1 text-sm text-green-400 hover:text-green-300 transition-colors"
                >
                  <PlusCircle className="w-4 h-4" /> Add Hobby
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-4 pt-6 border-t border-gray-700">
          <button
            type="button"
            onClick={() => navigate("/manage-student-profiles")}
            className="px-6 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {studentId && studentId !== "new" ? "Update Profile" : "Create Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}