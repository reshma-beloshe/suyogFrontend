import React, { useEffect, useState } from "react";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";
import httpClient from '../Api/axios';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { Event as EventIcon } from '@mui/icons-material';

const ReceptionMaster = () => {
  const [receptions, setReceptions] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;
  const [isAddPopupOpen, setIsAddPopupOpen] = useState(false);
  const [viewPopup, setViewPopup] = useState({ isOpen: false, reception: null });
  const [editPopup, setEditPopup] = useState({ isOpen: false, reception: null });
  const [employees, setEmployees] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [newReception, setNewReception] = useState({
    receptionDate: "",
    month: "",
    year: "",
    remarks: "",
    employeeId: null,
    shiftId: null
  });

  const fetchReceptions = async () => {
    try {
      const response = await httpClient.get('/Reception/getAll');
      setReceptions(response.data);
    } catch (error) {
      console.error("Error fetching receptions:", error);
      alert("Failed to fetch receptions. Please try again later.");
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await httpClient.get('/Employee/getAllEmployees');
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
      alert("Failed to fetch employees. Please try again later.");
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

  useEffect(() => {
    fetchReceptions();
    fetchEmployees();
    fetchShifts();
  }, []);

  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const currentReceptions = receptions.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(receptions.length / recordsPerPage);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(receptions.map(reception => ({
      ID: reception.receptionId,
      Date: reception.receptionDate,
      Employee: `${reception.employee?.employeeFirstName} ${reception.employee?.employeeLastName}`,
      Shift: reception.shift?.shiftName,
      Month: reception.month,
      Year: reception.year,
      Remarks: reception.remarks
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Receptions");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "Receptions.xlsx");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'employeeId' || name === 'shiftId') {
      setNewReception(prev => ({ ...prev, [name]: Number(value) }));
    } else {
      setNewReception(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      receptionDate: newReception.receptionDate,
      month: newReception.month,
      year: newReception.year,
      remarks: newReception.remarks,
      employee: {
        employeeId: newReception.employeeId
      },
      shift: {
        shiftId: newReception.shiftId
      }
    };

    try {
      await httpClient.post('/Reception/add', payload);
      alert("Reception added successfully!");
      fetchReceptions();
      setIsAddPopupOpen(false);
      setNewReception({
        receptionDate: "",
        month: "",
        year: "",
        remarks: "",
        employeeId: null,
        shiftId: null
      });
    } catch (error) {
      console.error("Error adding reception:", error.response?.data || error);
      alert("Failed to add reception. Please try again.");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await httpClient.put(`/Reception/update/${editPopup.reception.receptionId}`, editPopup.reception);
      alert("Reception updated successfully!");
      fetchReceptions();
      setEditPopup({ isOpen: false, reception: null });
    } catch (error) {
      console.error("Error updating reception:", error.response?.data || error);
      alert("Failed to update reception. Please try again.");
    }
  };

  const deleteReception = async (receptionId) => {
    if (window.confirm("Are you sure you want to delete this reception record?")) {
      try {
        await httpClient.delete(`/Reception/delete/${receptionId}`);
        alert("Reception deleted successfully!");
        fetchReceptions();

        if ((receptions.length - 1) % recordsPerPage === 0 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      } catch (error) {
        console.error("Error deleting reception:", error.response?.data || error);
        alert("Failed to delete reception. Please try again.");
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

        <h1 className="flex-grow text-center text-2xl font-semibold text-gray-800">
          <EventIcon style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          Reception Management
        </h1>

        <button
          className="bg-orange-500 hover:bg-blue-500 text-white px-4 py-2 rounded shadow font-medium"
          onClick={() => setIsAddPopupOpen(true)}
        >
          Add Reception
        </button>
      </div>

      <table className="w-full border-collapse mb-8 bg-white shadow-md">
        <thead>
          <tr>
            <th className="p-4 bg-blue-500 text-white">ID</th>
            <th className="p-4 bg-blue-500 text-white">Date</th>
            <th className="p-4 bg-blue-500 text-white">Employee</th>
            <th className="p-4 bg-blue-500 text-white">Shift</th>
            <th className="p-4 bg-blue-500 text-white">Month/Year</th>
            <th className="p-4 bg-blue-500 text-white">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentReceptions.length > 0 ? (
            currentReceptions.map((reception) => (
              <tr key={reception.receptionId} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="p-4">{reception.receptionId}</td>
                <td className="p-4">{reception.receptionDate}</td>
                <td className="p-4">
                  {reception.employee ? 
                    `${reception.employee.employeeFirstName} ${reception.employee.employeeLastName}` : 
                    'N/A'}
                </td>
                <td className="p-4">{reception.shift?.shiftName || 'N/A'}</td>
                <td className="p-4">{reception.month}/{reception.year}</td>
                <td className="p-4 flex gap-2">
                  <button 
                    className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded transition-colors"
                    onClick={() => setViewPopup({ isOpen: true, reception })}
                  >
                    View
                  </button>
                  <button 
                    className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded transition-colors"
                    onClick={() => setEditPopup({ isOpen: true, reception: {...reception} })}
                  >
                    Edit
                  </button>
                  <button 
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors"
                    onClick={() => deleteReception(reception.receptionId)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr><td colSpan="6" className="text-center italic p-5 text-gray-500">No records found.</td></tr>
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

      {/* Add Reception Popup */}
      <Popup open={isAddPopupOpen} onClose={() => setIsAddPopupOpen(false)} modal nested>
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
          <h2 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2">
            <EventIcon style={{ verticalAlign: 'middle', marginRight: '8px' }} />
            Add New Reception
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Date</label>
                <input
                  type="date"
                  name="receptionDate"
                  value={newReception.receptionDate}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Employee</label>
                <select
                  name="employeeId"
                  value={newReception.employeeId || ""}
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
                  value={newReception.shiftId || ""}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Shift</option>
                  {shifts.map(shift => (
                    <option key={shift.shiftId} value={shift.shiftId}>
                      {shift.shiftName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Month</label>
                <input
                  type="number"
                  name="month"
                  value={newReception.month}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  min="1"
                  max="12"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Year</label>
                <input
                  type="number"
                  name="year"
                  value={newReception.year}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  min="2000"
                  max="2100"
                  required
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="block text-sm font-medium text-gray-700">Remarks</label>
                <textarea
                  name="remarks"
                  value={newReception.remarks}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows="3"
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

      {/* View Reception Popup */}
      <Popup open={viewPopup.isOpen} onClose={() => setViewPopup({ isOpen: false, reception: null })} modal nested>
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-3xl">
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <h2 className="text-2xl font-bold text-gray-800">
              <EventIcon style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Reception Details
            </h2>
            <button 
              onClick={() => setViewPopup({ isOpen: false, reception: null })}
              className="text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {viewPopup.reception && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">Basic Information</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">ID:</span>
                      <span className="text-gray-800">{viewPopup.reception.receptionId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Date:</span>
                      <span className="text-gray-800">{viewPopup.reception.receptionDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Employee:</span>
                      <span className="text-gray-800">
                        {viewPopup.reception.employee ? 
                          `${viewPopup.reception.employee.employeeFirstName} ${viewPopup.reception.employee.employeeLastName}` : 
                          'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">Shift Information</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Shift:</span>
                      <span className="text-gray-800">{viewPopup.reception.shift?.shiftName || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Month:</span>
                      <span className="text-gray-800">{viewPopup.reception.month}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Year:</span>
                      <span className="text-gray-800">{viewPopup.reception.year}</span>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2 bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">Remarks</h3>
                  <p className="text-gray-800 whitespace-pre-wrap">
                    {viewPopup.reception.remarks || "No remarks provided"}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <div className="mt-6 flex justify-end border-t pt-4">
            <button
              onClick={() => setViewPopup({ isOpen: false, reception: null })}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </Popup>

      {/* Edit Reception Popup */}
      <Popup open={editPopup.isOpen} onClose={() => setEditPopup({ isOpen: false, reception: null })} modal nested>
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
          <h2 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2">
            <EventIcon style={{ verticalAlign: 'middle', marginRight: '8px' }} />
            Edit Reception
          </h2>
          {editPopup.reception && (
            <form onSubmit={handleUpdate}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Date</label>
                  <input
                    type="date"
                    name="receptionDate"
                    value={editPopup.reception.receptionDate}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      reception: { ...editPopup.reception, receptionDate: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Employee</label>
                  <select
                    name="employeeId"
                    value={editPopup.reception.employee?.employeeId || ""}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      reception: { 
                        ...editPopup.reception, 
                        employee: { 
                          ...editPopup.reception.employee, 
                          employeeId: e.target.value 
                        } 
                      }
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
                    value={editPopup.reception.shift?.shiftId || ""}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      reception: { 
                        ...editPopup.reception, 
                        shift: { 
                          ...editPopup.reception.shift, 
                          shiftId: e.target.value 
                        } 
                      }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select Shift</option>
                    {shifts.map(shift => (
                      <option key={shift.shiftId} value={shift.shiftId}>
                        {shift.shiftName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Month</label>
                  <input
                    type="number"
                    name="month"
                    value={editPopup.reception.month}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      reception: { ...editPopup.reception, month: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="1"
                    max="12"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Year</label>
                  <input
                    type="number"
                    name="year"
                    value={editPopup.reception.year}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      reception: { ...editPopup.reception, year: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="2000"
                    max="2100"
                    required
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Remarks</label>
                  <textarea
                    name="remarks"
                    value={editPopup.reception.remarks}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      reception: { ...editPopup.reception, remarks: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows="3"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setEditPopup({ isOpen: false, reception: null })}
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

export default ReceptionMaster;