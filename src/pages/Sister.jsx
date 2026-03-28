import React, { useEffect, useState } from "react";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";
import httpClient from '../Api/axios';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

// Sister Add Component
const SisterAdd = ({ isOpen, setIsOpen, onSisterAdded }) => {
  const today = new Date().toISOString().split('T')[0];
  const initialState = {
    dutyDate: today,
    shiftId: "",
    employeeId: "",
    status: "Active"
  };

  const [sister, setSister] = useState(initialState);
  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [shiftsResponse, employeesResponse] = await Promise.all([
          httpClient.get("/Shift/getAllShifts"),
          httpClient.get("/Employee/getAllEmployees")
        ]);
        setShifts(shiftsResponse.data || []);
        setEmployees(employeesResponse.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  const handleChange = (e) => {
    setSister({ ...sister, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...sister,
        shift: sister.shiftId ? { shiftId: parseInt(sister.shiftId) } : null,
        employee: sister.employeeId ? { employeeId: parseInt(sister.employeeId) } : null
      };
      delete payload.shiftId;
      delete payload.employeeId;

      await httpClient.post("/Sister/addSister", payload);
      alert("Sister added successfully!");
      setIsOpen(false);
      setSister(initialState);
      if (onSisterAdded) {
        onSisterAdded();
      }
    } catch (error) {
      console.error("Error adding sister:", error.response?.data || error);
      alert("Failed to add sister. Please try again.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Add Sister</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employee *</label>
              <select
                name="employeeId"
                value={sister.employeeId}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select Employee</option>
                {employees.map((employee) => (
                  <option key={employee.employeeId} value={employee.employeeId}>
                    {employee.employeeFirstName} {employee.employeeLastName} 
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Shift *</label>
              <select
                name="shiftId"
                value={sister.shiftId}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select Shift</option>
                {shifts.map((shift) => (
                  <option key={shift.shiftId} value={shift.shiftId}>
                    {shift.shiftName} 
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duty Date *</label>
              <input
                type="date"
                name="dutyDate"
                value={sister.dutyDate}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <button
              type="submit"
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded font-medium"
            >
              Add Sister
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Sister View Component
const SisterView = ({ viewPopup, setViewPopup }) => {
  const { sister, isOpen } = viewPopup;

  if (!isOpen || !sister) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-6 text-center">Sister Details</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="font-semibold text-lg text-gray-800 mb-4 border-b pb-2">Basic Information</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">ID:</span>
                <span className="text-gray-900">{sister?.sisterId || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Duty Date:</span>
                <span className="text-gray-900">{sister?.dutyDate ? new Date(sister.dutyDate).toLocaleDateString() : "N/A"}</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="font-semibold text-lg text-gray-800 mb-4 border-b pb-2">Associations</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Employee:</span>
                <span className="text-gray-900">
                  {sister?.employee ? 
                    `${sister.employee.employeeFirstName} ${sister.employee.employeeLastName}` : 
                    "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Shift:</span>
                <span className="text-gray-900">{sister?.shift?.shiftName || "N/A"}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={() => setViewPopup({ isOpen: false, sister: null })}
            className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Sister Edit Component
const SisterEdit = ({ isOpen, setIsOpen, sisterData, onSisterUpdated }) => {
  const initialState = {
    sisterId: "",
    dutyDate: "",
    shiftId: "",
    employeeId: "",
    status: "Active"
  };

  const [sister, setSister] = useState(initialState);
  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [shiftsResponse, employeesResponse] = await Promise.all([
          httpClient.get("/Shift/getAllShifts"),
          httpClient.get("/Employee/getAllEmployees")
        ]);
        setShifts(shiftsResponse.data || []);
        setEmployees(employeesResponse.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  useEffect(() => {
    if (sisterData && isOpen) {
      setSister({
        sisterId: sisterData.sisterId || "",
        dutyDate: sisterData.dutyDate ? sisterData.dutyDate.split('T')[0] : "",
        shiftId: sisterData.shift?.shiftId || "",
        employeeId: sisterData.employee?.employeeId || "",
        status: sisterData.status || "Active"
      });
    } else if (!isOpen) {
      setSister(initialState);
    }
  }, [sisterData, isOpen]);

  const handleChange = (e) => {
    setSister({ ...sister, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...sister,
        shift: sister.shiftId ? { shiftId: parseInt(sister.shiftId) } : null,
        employee: sister.employeeId ? { employeeId: parseInt(sister.employeeId) } : null
      };
      delete payload.shiftId;
      delete payload.employeeId;

      await httpClient.put(`/Sister/updateSister/${sister.sisterId}`, payload);
      alert("Sister updated successfully!");
      setIsOpen(false);
      if (onSisterUpdated) {
        onSisterUpdated();
      }
    } catch (error) {
      console.error("Error updating sister:", error.response?.data || error);
      alert("Failed to update sister. Please try again.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Edit Sister</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employee *</label>
              <select
                name="employeeId"
                value={sister.employeeId}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select Employee</option>
                {employees.map((employee) => (
                  <option key={employee.employeeId} value={employee.employeeId}>
                    {employee.employeeFirstName} {employee.employeeLastName} 
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Shift *</label>
              <select
                name="shiftId"
                value={sister.shiftId}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select Shift</option>
                {shifts.map((shift) => (
                  <option key={shift.shiftId} value={shift.shiftId}>
                    {shift.shiftName} 
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duty Date *</label>
              <input
                type="date"
                name="dutyDate"
                value={sister.dutyDate}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <button
              type="submit"
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded font-medium"
            >
              Update Sister
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Main Sister Component
const Sister = () => {
  const [sisters, setSisters] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;
  const [isAddPopupOpen, setIsAddPopupOpen] = useState(false);
  const [viewPopup, setViewPopup] = useState({ isOpen: false, sister: null });
  const [editPopup, setEditPopup] = useState({ isOpen: false, sister: null });

  const fetchSisters = async () => {
    try {
      const response = await httpClient.get(`/Sister/getAllSisters`);
      setSisters(response.data);
    } catch (error) {
      console.error("Error fetching sisters:", error);
      alert("Failed to fetch sisters. Please try again later.");
    }
  };

  useEffect(() => {
    fetchSisters();
  }, []);

  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const currentSisters = sisters.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(sisters.length / recordsPerPage);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(sisters);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sisters");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "Sisters.xlsx");
  };

  const handleSisterAdded = () => {
    fetchSisters();
    setIsAddPopupOpen(false);
  };

  const handleSisterUpdated = () => {
    fetchSisters();
    setEditPopup({ isOpen: false, sister: null });
  };

  const deleteSister = async (sisterId) => {
    if (window.confirm("Are you sure you want to delete this sister?")) {
      try {
        await httpClient.delete(`/Sister/deleteSister/${sisterId}`);
        alert("Sister deleted successfully!");
        fetchSisters();

        if ((sisters.length - 1) % recordsPerPage === 0 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      } catch (error) {
        console.error("Error deleting sister:", error.response?.data || error);
        alert("Failed to delete sister. Please try again.");
      }
    }
  };

  return (
    <>
      <div className="p-8 font-sans bg-gray-50 min-h-screen">
        <div className="flex items-center justify-between mb-5 gap-2.5">
          <button
            onClick={() => window.history.back()}
            className="bg-orange-500 hover:bg-blue-500 text-white px-4 py-2 rounded shadow font-medium transition-colors duration-300"
          >
            &larr; Back
          </button>

          <h1 className="flex-grow text-center text-2xl font-semibold text-gray-800">Sister Management</h1>

          <button
            className="bg-orange-500 hover:bg-blue-500 text-white px-4 py-2 rounded shadow font-medium transition-colors duration-300"
            onClick={() => setIsAddPopupOpen(true)}
          >
            Add Sister
          </button>
        </div>

        <table className="w-full border-collapse mb-8 bg-white shadow-md">
          <thead>
            <tr>
              <th className="p-4 text-left bg-blue-500 text-white">ID</th>
              <th className="p-4 text-left bg-blue-500 text-white">Employee</th>
              <th className="p-4 text-left bg-blue-500 text-white">Shift</th>
              <th className="p-4 text-left bg-blue-500 text-white">Duty Date</th>
              <th className="p-4 text-left bg-blue-500 text-white">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentSisters.length > 0 ? (
              currentSisters.map((s) => (
                <tr key={s.sisterId} className="border-b border-gray-200">
                  <td className="p-4">{s.sisterId}</td>
                  <td className="p-4">
                    {s.employee ? 
                      `${s.employee.employeeFirstName} ${s.employee.employeeLastName}` : 
                      "N/A"}
                  </td>
                  <td className="p-4">{s.shift?.shiftName || "N/A"}</td>
                  <td className="p-4">{s.dutyDate ? new Date(s.dutyDate).toLocaleDateString() : "N/A"}</td>
                  <td className="p-4 flex gap-2">
                    <button 
                      className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded font-bold transition-colors duration-300" 
                      onClick={() => setViewPopup({ isOpen: true, sister: s })}
                    >
                      View
                    </button>
                    <button 
                      className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded font-bold transition-colors duration-300" 
                      onClick={() => setEditPopup({ isOpen: true, sister: s })}
                    >
                      Edit
                    </button>
                    <button 
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-bold transition-colors duration-300" 
                      onClick={() => deleteSister(s.sisterId)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center italic p-5 text-gray-500">No records found.</td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="flex justify-center items-center gap-3">
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium transition-colors duration-300 disabled:bg-gray-300 disabled:cursor-not-allowed"
            onClick={handlePrev} 
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span className="font-semibold text-gray-700">Page {currentPage} of {totalPages || 1}</span>
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium transition-colors duration-300 disabled:bg-gray-300 disabled:cursor-not-allowed"
            onClick={handleNext} 
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Next
          </button>
        </div>

        <div className="mt-6 flex justify-center">
          <button
            className="bg-orange-500 hover:bg-blue-500 text-white px-6 py-2 rounded shadow font-medium transition-colors duration-300"
            onClick={downloadExcel}
          >
            Download Excel
          </button>
        </div>
      </div>

      {/* Popups */}
      {isAddPopupOpen && (
        <SisterAdd
          isOpen={isAddPopupOpen}
          setIsOpen={setIsAddPopupOpen}
          onSisterAdded={handleSisterAdded}
        />
      )}

      {viewPopup.isOpen && (
        <SisterView
          viewPopup={viewPopup}
          setViewPopup={setViewPopup}
        />
      )}

      {editPopup.isOpen && (
        <SisterEdit
          isOpen={editPopup.isOpen}
          setIsOpen={(val) => setEditPopup({ isOpen: val, sister: null })}
          sisterData={editPopup.sister}
          onSisterUpdated={handleSisterUpdated}
        />
      )}
    </>
  );
};

export default Sister;