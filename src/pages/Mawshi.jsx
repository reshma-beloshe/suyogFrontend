import React, { useEffect, useState } from "react";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";
import httpClient from '../Api/axios';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const Mawshi = () => {
  const [mawshis, setMawshis] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;
  const [isAddPopupOpen, setIsAddPopupOpen] = useState(false);
  const [viewPopup, setViewPopup] = useState({ isOpen: false, mawshi: null });
  const [editPopup, setEditPopup] = useState({ isOpen: false, mawshi: null });
  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);
  
  // Set default date to today when component mounts
  const today = new Date().toISOString().split('T')[0];
  const [newMawshi, setNewMawshi] = useState({
    dutyDate: today,
    shiftId: null,
    employeeId: null
  });

  const fetchMawshis = async () => {
    try {
      const response = await httpClient.get(`/Mawshi/getAllMawshis`);
      setMawshis(response.data);
    } catch (error) {
      console.error("Error fetching mawshis:", error);
      alert("Failed to fetch mawshis. Please try again later.");
    }
  };

  const fetchShifts = async () => {
    try {
      const response = await httpClient.get('/Shift/getAllShifts');
      setShifts(response.data);
    } catch (error) {
      console.error("Error fetching shifts:", error);
      alert("Failed to fetch shifts. Please try again later.");
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await httpClient.get('/Employee/getAllEmployees');
      console.log("Employees data:", response.data);
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
      alert("Failed to fetch employees. Please try again later.");
    }
  };

  useEffect(() => {
    fetchMawshis();
    fetchShifts();
    fetchEmployees();
  }, []);

  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const currentMawshis = mawshis.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(mawshis.length / recordsPerPage);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(mawshis);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Mawshi");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "Mawshi.xlsx");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if(name === 'shiftId' || name === 'employeeId'){
      setNewMawshi(prev => ({ ...prev, [name]: Number(value) }));
    }else{
      setNewMawshi(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let obj = {
      dutyDate: newMawshi.dutyDate,
      shift: {
        shiftId: newMawshi.shiftId
      },
      employee: {
        employeeId: newMawshi.employeeId
      }    
    }

    try {
      await httpClient.post('/Mawshi/addMawshi', obj);
      alert("Mawshi added successfully!");
      fetchMawshis();
      setIsAddPopupOpen(false);
      setNewMawshi({
        dutyDate: today,
        shiftId: null,
        employeeId: null
      });
    } catch (error) {
      console.error("Error adding mawshi:", error.response?.data || error);
      alert("Failed to add mawshi. Please try again.");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await httpClient.put(`/Mawshi/updateMawshi/${editPopup.mawshi.mawshiId}`, editPopup.mawshi);
      alert("Mawshi updated successfully!");
      fetchMawshis();
      setEditPopup({ isOpen: false, mawshi: null });
    } catch (error) {
      console.error("Error updating mawshi:", error.response?.data || error);
      alert("Failed to update mawshi. Please try again.");
    }
  };

  const deleteMawshi = async (mawshiId) => {
    if (window.confirm("Are you sure you want to delete this mawshi?")) {
      try {
        await httpClient.delete(`/Mawshi/deleteMawshi/${mawshiId}`);
        alert("Mawshi deleted successfully!");
        fetchMawshis();

        if ((mawshis.length - 1) % recordsPerPage === 0 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      } catch (error) {
        console.error("Error deleting mawshi:", error.response?.data || error);
        alert("Failed to delete mawshi. Please try again.");
      }
    }
  };

  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between mb-5 gap-2.5">
        <button
          onClick={() => window.history.back()}
          className="bg-orange-500 hover:bg-blue-500 text-white px-4 py-2 rounded shadow font-medium"
        >
          &larr; Back
        </button>

        <h1 className="flex-grow text-center text-2xl font-semibold text-gray-800">Mawshi Management</h1>

        <button
          className="bg-orange-500 hover:bg-blue-500 text-white px-4 py-2 rounded shadow font-medium"
          onClick={() => setIsAddPopupOpen(true)}
        >
          Add Mawshi
        </button>
      </div>

      <table className="w-full border-collapse mb-8 bg-white shadow-md">
        <thead>
          <tr>
            <th className="p-4 bg-blue-500 text-white">ID</th>
            <th className="p-4 bg-blue-500 text-white">Employee</th>
            <th className="p-4 bg-blue-500 text-white">Shift</th>
            <th className="p-4 bg-blue-500 text-white">Duty Date</th>
            <th className="p-4 bg-blue-500 text-white">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentMawshis.length > 0 ? (
            currentMawshis.map((m) => (
              <tr key={m.mawshiId} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="p-4">{m.mawshiId}</td>
                <td className="p-4">
                  {m.employee 
                    ? `${m.employee.employeeFirstName} ${m.employee.employeeLastName}`
                    : "N/A"}
                </td>
                <td className="p-4">{m.shift?.shiftName || "N/A"}</td>
                <td className="p-4">{m.dutyDate}</td>
                <td className="p-4 flex gap-2">
                  <button 
                    className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded transition-colors"
                    onClick={() => setViewPopup({ isOpen: true, mawshi: m })}
                  >
                    View
                  </button>
                  <button 
                    className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded transition-colors"
                    onClick={() => setEditPopup({ isOpen: true, mawshi: m })}
                  >
                    Edit
                  </button>
                  <button 
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors"
                    onClick={() => deleteMawshi(m.mawshiId)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr><td colSpan="5" className="text-center italic p-5 text-gray-500">No records found.</td></tr>
          )}
        </tbody>
      </table>

      <div className="flex justify-center items-center gap-3">
        <button
          className={`bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={handlePrev} disabled={currentPage === 1}
        >Previous</button>
        <span className="font-semibold text-gray-700">Page {currentPage} of {totalPages || 1}</span>
        <button
          className={`bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded ${currentPage === totalPages || totalPages === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={handleNext} disabled={currentPage === totalPages || totalPages === 0}
        >Next</button>
      </div>

      <div className="mt-6 flex justify-center">
        <button
          className="bg-orange-500 hover:bg-blue-500 text-white px-6 py-2 rounded shadow font-medium transition-colors"
          onClick={downloadExcel}
        >Download Excel</button>
      </div>

      {/* Add Mawshi Popup */}
      <Popup open={isAddPopupOpen} onClose={() => setIsAddPopupOpen(false)} modal nested>
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
          <h2 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2">Add New Mawshi</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Employee</label>
                <select
                  name="employeeId"
                  value={newMawshi.employeeId}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Employee</option>
                  {employees.map(employee => (
                    <option key={employee.employeeId} value={employee.employeeId}>
                      {`${employee.employeeFirstName} ${employee.employeeLastName}`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Shift</label>
                <select
                  name="shiftId"
                  value={newMawshi.shiftId}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Shift</option>
                  {shifts.map(shift => (
                    <option key={shift.shiftId} value={shift.shiftId}>{shift.shiftName}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Duty Date</label>
                <input
                  type="date"
                  name="dutyDate"
                  value={newMawshi.dutyDate}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setIsAddPopupOpen(false)}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      </Popup>

      {/* View Mawshi Popup */}
      <Popup open={viewPopup.isOpen} onClose={() => setViewPopup({ isOpen: false, mawshi: null })} modal nested>
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-3xl">
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <h2 className="text-2xl font-bold text-gray-800">Mawshi Details</h2>
            <button 
              onClick={() => setViewPopup({ isOpen: false, mawshi: null })}
              className="text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {viewPopup.mawshi && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">Basic Information</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">ID:</span>
                      <span className="text-gray-800">{viewPopup.mawshi.mawshiId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Duty Date:</span>
                      <span className="text-gray-800">{viewPopup.mawshi.dutyDate}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">Associations</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Employee:</span>
                      <span className="text-gray-800">
                        {viewPopup.mawshi.employee 
                          ? `${viewPopup.mawshi.employee.employeeFirstName} ${viewPopup.mawshi.employee.employeeLastName}`
                          : "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Shift:</span>
                      <span className="text-gray-800">{viewPopup.mawshi.shift?.shiftName || "N/A"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div className="mt-6 flex justify-end border-t pt-4">
            <button
              onClick={() => setViewPopup({ isOpen: false, mawshi: null })}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </Popup>

      {/* Edit Mawshi Popup */}
      <Popup open={editPopup.isOpen} onClose={() => setEditPopup({ isOpen: false, mawshi: null })} modal nested>
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
          <h2 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2">Edit Mawshi</h2>
          {editPopup.mawshi && (
            <form onSubmit={handleUpdate}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Employee</label>
                  <select
                    name="employeeId"
                    value={editPopup.mawshi.employee?.employeeId || ""}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      mawshi: { ...editPopup.mawshi, employee: { ...editPopup.mawshi.employee, employeeId: e.target.value } }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select Employee</option>
                    {employees.map(employee => (
                      <option key={employee.employeeId} value={employee.employeeId}>
                        {`${employee.employeeFirstName} ${employee.employeeLastName}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Shift</label>
                  <select
                    name="shiftId"
                    value={editPopup.mawshi.shift?.shiftId || ""}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      mawshi: { ...editPopup.mawshi, shift: { ...editPopup.mawshi.shift, shiftId: e.target.value } }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select Shift</option>
                    {shifts.map(shift => (
                      <option key={shift.shiftId} value={shift.shiftId}>{shift.shiftName}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Duty Date</label>
                  <input
                    type="date"
                    name="dutyDate"
                    value={editPopup.mawshi.dutyDate}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      mawshi: { ...editPopup.mawshi, dutyDate: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setEditPopup({ isOpen: false, mawshi: null })}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors"
                >
                  Update
                </button>
              </div>
            </form>
          )}
        </div>
      </Popup>
    </div>
  );
};

export default Mawshi;