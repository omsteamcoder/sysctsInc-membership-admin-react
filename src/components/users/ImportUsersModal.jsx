import React, { useState, useRef } from "react";
import { usersApi } from "../../lib/api-client";
import {
  Upload,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle,
  XCircle,
  Loader2,
  Download,
} from "lucide-react";
import { toast } from "react-hot-toast";

const ImportUsersModal = ({ isOpen, onClose, onSuccess }) => {
  const [step, setStep] = useState(1); // 1: Upload, 2: Validate, 3: Import
  const [file, setFile] = useState(null);
  const [validationResult, setValidationResult] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const [importMode, setImportMode] = useState("safe");
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Supported file types
  const acceptedFileTypes = ".xlsx,.xls,.csv";

  const downloadTemplate = () => {
    const templateData = [
      [
        "S.No",
        "Receipt Images",
        "Payment Details",
        "Payment Status",
        "Payment Amount",
        "Payment Due Date",
        "Status",
      ],
      [
        "1",
        "",
        "SYS1, vinothkannan1986, vinothkannanvkr@gmail.com, 94738182, Subha Yathra Services",
        "pending",
        "2500.00",
        "2024-12-31",
        "In-Active",
      ],
      [
        "2",
        "",
        "SYS5, veersutha, veerasarmy502@gmail.com, 06380564905, Subha Yathra Services",
        "completed",
        "5000.00",
        "2024-11-15",
        "In-Active",
      ],
      [
        "3",
        "",
        "SYS11, kumar@13, mukumara@gmail.com, 9500728012, Subha Yathra Services",
        "overdue",
        "3000.00",
        "2024-10-01",
        "In-Active",
      ],
    ];

    let csvContent = "data:text/csv;charset=utf-8,";
    templateData.forEach((row) => {
      csvContent += row.map((cell) => `"${cell}"`).join(",") + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "user_import_template_SYS_format.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("SYS Excel template downloaded!");
  };
  // Handle file selection
  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const fileExt = selectedFile.name.split(".").pop().toLowerCase();
    if (!["xlsx", "xls", "csv"].includes(fileExt)) {
      toast.error("Please select Excel or CSV files only");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      // 10MB limit
      toast.error("File size must be less than 10MB");
      return;
    }

    setFile(selectedFile);
    toast.success(`File selected: ${selectedFile.name}`);
  };

  // Validate file
  const handleValidate = async () => {
    if (!file) {
      toast.error("Please select a file first");
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const result = await usersApi.bulkValidate(formData);
      setValidationResult(result);
      setStep(2);
      toast.success(`Validation complete: ${result.totalRows} rows found`);
    } catch (error) {
      toast.error(error.message || "Failed to validate file");
    } finally {
      setIsLoading(false);
    }
  };

  // Execute import
  const handleImport = async () => {
    if (!file || !validationResult) return;

    setIsLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const result = await usersApi.bulkOnboard(formData, importMode);
      setImportResult(result);
      setStep(3);

      if (result.summary.errors > 0) {
        toast.success(`Import completed with ${result.summary.errors} errors`);
      } else {
        toast.success(`Successfully imported ${result.summary.created} users`);
      }

      // Trigger refresh in parent component
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error(error.message || "Failed to import users");
    } finally {
      setIsLoading(false);
    }
  };

  // Reset modal
  const handleReset = () => {
    setFile(null);
    setValidationResult(null);
    setImportResult(null);
    setStep(1);
    setImportMode("safe");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden mx-4">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl text-white">
                <Upload size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {step === 1 && "Upload User Data"}
                  {step === 2 && "Review & Import"}
                  {step === 3 && "Import Results"}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {step === 1 && "Upload Excel/CSV file with user information"}
                  {step === 2 && "Review validation results before importing"}
                  {step === 3 && "Import process completed"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500 dark:text-gray-400"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {/* STEP 1: Upload */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 mb-4">
                  <FileSpreadsheet
                    className="text-green-600 dark:text-green-400"
                    size={32}
                  />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Upload User Data File
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
                  Upload Excel (.xlsx, .xls) or CSV file with user information
                </p>
              </div>

              {/* File Upload Area */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all hover:border-green-500 hover:bg-green-50 dark:hover:bg-green-900/10 ${
                  file
                    ? "border-green-500 bg-green-50 dark:bg-green-900/10"
                    : "border-gray-300 dark:border-gray-600"
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept={acceptedFileTypes}
                  className="hidden"
                />

                {file ? (
                  <div className="space-y-3">
                    <CheckCircle className="mx-auto text-green-500" size={48} />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {file.name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {(file.size / 1024).toFixed(1)} KB • Ready to validate
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                        if (fileInputRef.current)
                          fileInputRef.current.value = "";
                      }}
                      className="text-sm text-rose-500 hover:text-rose-600 font-medium"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700">
                      <Upload className="text-gray-400" size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        Click to upload or drag & drop
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Excel (.xlsx, .xls) or CSV files up to 10MB
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Template Download */}
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      Need a template?
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Download our template to ensure correct formatting
                    </p>
                  </div>
                  <button
                    onClick={downloadTemplate}
                    className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Download size={16} />
                    Download Template
                  </button>
                </div>
              </div>

              {/* Required Columns - Updated with Payment Fields */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Required Columns (Include Payment Fields):
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Payment Status
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      completed/pending/overdue
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Payment Amount
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Decimal value
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Payment Due Date
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      YYYY-MM-DD format
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Validation Results */}
          {step === 2 && validationResult && (
            <div className="space-y-6">
              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {validationResult.totalRows}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                    Total Rows
                  </p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {validationResult.newUsers}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                    New Users
                  </p>
                </div>
                <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                    {validationResult.existingUsers}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                    Existing Users
                  </p>
                </div>
              </div>

              {/* Import Mode Selection */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Import Mode
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      value: "safe",
                      label: "Safe Mode",
                      description: "Update only missing data",
                      color:
                        "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300",
                    },
                    {
                      value: "update",
                      label: "Update Mode",
                      description: "Update all matching fields",
                      color:
                        "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
                    },
                    {
                      value: "skip",
                      label: "Skip Mode",
                      description: "Skip existing users",
                      color:
                        "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300",
                    },
                    {
                      value: "validate",
                      label: "Validate Only",
                      description: "No changes, just validate",
                      color:
                        "bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300",
                    },
                  ].map((modeOption) => (
                    <label
                      key={modeOption.value}
                      className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                        importMode === modeOption.value
                          ? `border-green-500 ${modeOption.color}`
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="importMode"
                          value={modeOption.value}
                          checked={importMode === modeOption.value}
                          onChange={(e) => setImportMode(e.target.value)}
                          className="text-green-500 focus:ring-green-500"
                        />
                        <div>
                          <p className="font-medium">{modeOption.label}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {modeOption.description}
                          </p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Recommended Mode Alert */}
              <div
                className={`p-4 rounded-xl ${validationResult.existingUsers > 0 ? "bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800" : "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"}`}
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className={`mt-0.5 ${validationResult.existingUsers > 0 ? "text-amber-500" : "text-green-500"}`}
                    size={18}
                  />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Recommended:{" "}
                      <span className="capitalize">
                        {validationResult.recommendedMode} Mode
                      </span>
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      {validationResult.existingUsers > 0
                        ? `${validationResult.existingUsers} existing users found. ${validationResult.recommendedMode} mode is recommended.`
                        : "All users are new. Safe mode is recommended."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sample Preview */}
              {validationResult.details.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                    Sample Data Preview
                  </h4>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-gray-100 dark:bg-gray-800">
                            <th className="px-4 py-2 text-left font-medium">
                              Email
                            </th>
                            <th className="px-4 py-2 text-left font-medium">
                              Status
                            </th>
                            <th className="px-4 py-2 text-left font-medium">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                          {validationResult.details
                            .slice(0, 5)
                            .map((item, index) => (
                              <tr key={index}>
                                <td className="px-4 py-2 font-medium">
                                  {item.rowData.email || "No email"}
                                </td>
                                <td className="px-4 py-2">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                                      item.exists
                                        ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300"
                                        : "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                                    }`}
                                  >
                                    {item.exists ? (
                                      <>
                                        <AlertCircle size={10} />
                                        Existing
                                      </>
                                    ) : (
                                      <>
                                        <CheckCircle size={10} />
                                        New
                                      </>
                                    )}
                                  </span>
                                </td>
                                <td className="px-4 py-2 text-gray-500 dark:text-gray-400">
                                  {item.actionsRequired}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Import Results */}
          {step === 3 && importResult && (
            <div className="space-y-6">
              {/* Success Banner */}
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white">
                <div className="flex items-center gap-3">
                  <CheckCircle size={24} />
                  <div>
                    <h3 className="text-lg font-bold">Import Complete!</h3>
                    <p className="text-green-100 text-sm mt-1">
                      Processed {importResult.results.length} records
                    </p>
                  </div>
                </div>
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  {
                    label: "Created",
                    value: importResult.summary.created,
                    color: "text-green-600 dark:text-green-400",
                    bg: "bg-green-50 dark:bg-green-900/20",
                  },
                  {
                    label: "Updated",
                    value: importResult.summary.updated,
                    color: "text-blue-600 dark:text-blue-400",
                    bg: "bg-blue-50 dark:bg-blue-900/20",
                  },
                  {
                    label: "Skipped",
                    value: importResult.summary.skipped,
                    color: "text-amber-600 dark:text-amber-400",
                    bg: "bg-amber-50 dark:bg-amber-900/20",
                  },
                  {
                    label: "Errors",
                    value: importResult.summary.errors,
                    color: "text-rose-600 dark:text-rose-400",
                    bg: "bg-rose-50 dark:bg-rose-900/20",
                  },
                  {
                    label: "Exists",
                    value: importResult.summary.exists,
                    color: "text-gray-600 dark:text-gray-400",
                    bg: "bg-gray-50 dark:bg-gray-900/20",
                  },
                  {
                    label: "Total",
                    value: importResult.summary.total,
                    color: "text-indigo-600 dark:text-indigo-400",
                    bg: "bg-indigo-50 dark:bg-indigo-900/20",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={`${stat.bg} rounded-xl p-4 text-center`}
                  >
                    <p className={`text-2xl font-bold ${stat.color}`}>
                      {stat.value}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Errors List */}
              {importResult.summary.errors > 0 && (
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    Errors Found
                  </h4>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl overflow-hidden">
                    <div className="overflow-x-auto max-h-40">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-gray-100 dark:bg-gray-800">
                            <th className="px-4 py-2 text-left font-medium">
                              Email
                            </th>
                            <th className="px-4 py-2 text-left font-medium">
                              Error
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                          {importResult.results
                            .filter((r) => r.status === "Error")
                            .slice(0, 10)
                            .map((error, index) => (
                              <tr key={index}>
                                <td className="px-4 py-2 font-medium">
                                  {error.email || "Unknown"}
                                </td>
                                <td className="px-4 py-2 text-rose-600 dark:text-rose-400">
                                  {error.detail}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Mode Used */}
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Import Mode
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white capitalize">
                    {importResult.modeUsed}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Completed
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(importResult.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {[1, 2, 3].map((stepNum) => (
                <div
                  key={stepNum}
                  className={`w-2 h-2 rounded-full ${
                    step === stepNum
                      ? "bg-green-500"
                      : step > stepNum
                        ? "bg-green-300"
                        : "bg-gray-300 dark:bg-gray-600"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              {step === 1 && (
                <>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleValidate}
                    disabled={!file || isLoading}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="animate-spin" size={18} />
                        Validating...
                      </>
                    ) : (
                      <>
                        Next: Validate
                        <span className="opacity-75">→</span>
                      </>
                    )}
                  </button>
                </>
              )}

              {step === 2 && (
                <>
                  <button
                    onClick={() => setStep(1)}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg font-medium"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={handleImport}
                    disabled={isLoading}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="animate-spin" size={18} />
                        Importing...
                      </>
                    ) : (
                      <>
                        Import Users
                        <span className="opacity-75">✓</span>
                      </>
                    )}
                  </button>
                </>
              )}

              {step === 3 && (
                <>
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg font-medium"
                  >
                    Import Another File
                  </button>
                  <button
                    onClick={() => {
                      handleReset();
                      onClose();
                    }}
                    className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold hover:opacity-90 transition-all"
                  >
                    Done
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportUsersModal;
