import React, { useEffect, useState } from "react";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";
import httpClient from '../Api/axios';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { AttachMoney as MoneyIcon, Add as AddIcon } from '@mui/icons-material';

const AdvanceDashboard = () => {
  const [advances, setAdvances] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5; // Changed to show 5 records per page
  const [viewPopup, setViewPopup] = useState({ isOpen: false, advance: null });
  const [editPopup, setEditPopup] = useState({ isOpen: false, advance: null });
  const [employees, setEmployees] = useState([]);
  const [successData, setSuccessData] = useState(null);
  const [isAddPopupOpen, setIsAddPopupOpen] = useState(false);
  const [newAdvance, setNewAdvance] = useState({
    advanceAmountDate: new Date().toISOString().split('T')[0], // Set today's date as default
    ipd: "",
    opd: "",
    salaryAdvanced: "",
    others: "",
    recoveryFromSalary: "",
    remarks: "",
    employeeId: null
  });

  const fetchAdvances = async () => {
    try {
      const response = await httpClient.get('/AdvanceAllocation/getAll');
      setAdvances(response.data);
    } catch (error) {
      console.error("Error fetching advances:", error);
      alert("Failed to fetch advances. Please try again later.");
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

  useEffect(() => {
    fetchAdvances();
    fetchEmployees();
  }, []);

  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const currentAdvances = advances.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(advances.length / recordsPerPage);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(advances.map(advance => ({
      'Sr. No': advance.allocationId,
      'Name': `${advance.employee?.employeeFirstName} ${advance.employee?.employeeLastName}`,
      'Privious Balance': formatCurrency(advance.previousBalance),
      'IPD': formatCurrency(advance.ipd),
      'OPD': formatCurrency(advance.opd),
      'Sal Adv': formatCurrency(advance.salaryAdvanced),
      'Others': formatCurrency(advance.others),
      'Total Adv': formatCurrency(
        (Number(advance.ipd) || 0) + 
        (Number(advance.opd) || 0) + 
        (Number(advance.salaryAdvanced) || 0) + 
        (Number(advance.others) || 0)
      ),
      'Recovery from Salary': formatCurrency(advance.recoveryFromSalary),
      'Balance': formatCurrency(advance.balance),
      'Remarks': advance.remarks
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "AdvanceAllocations");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "AdvanceAllocations.xlsx");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await httpClient.put(`/AdvanceAllocation/update/${editPopup.advance.allocationId}`, editPopup.advance);
      alert("Advance updated successfully!");
      fetchAdvances();
      setEditPopup({ isOpen: false, advance: null });
    } catch (error) {
      console.error("Error updating advance:", error.response?.data || error);
      alert("Failed to update advance. Please try again.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      advanceAmountDate: newAdvance.advanceAmountDate,
      ipd: newAdvance.ipd || 0,
      opd: newAdvance.opd || 0,
      salaryAdvanced: newAdvance.salaryAdvanced || 0,
      others: newAdvance.others || 0,
      recoveryFromSalary: newAdvance.recoveryFromSalary || 0,
      remarks: newAdvance.remarks,
      employee: {
        employeeId: newAdvance.employeeId
      }
    };

    try {
      const response = await httpClient.post('/AdvanceAllocation/add', payload);
      setSuccessData({
        message: response.data.message,
        ipd: response.data.ipd,
        opd: response.data.opd,
        salaryAdvanced: response.data.salaryAdvanced,
        others: response.data.others,
        total: response.data.total,
        recoveryFromSalary: response.data.recoveryFromSalary,
        previousBalance: response.data.previousBalance,
        totalBalance: response.data.totalBalance
      });
      fetchAdvances();
      setIsAddPopupOpen(false);
      setNewAdvance({
        advanceAmountDate: new Date().toISOString().split('T')[0], // Reset to today's date
        ipd: "",
        opd: "",
        salaryAdvanced: "",
        others: "",
        recoveryFromSalary: "",
        remarks: "",
        employeeId: null
      });
    } catch (error) {
      console.error("Error adding advance:", error.response?.data || error);
      alert("Failed to add advance. Please try again.");
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(value || 0);
  };

  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      {/* Success Message Popup - Updated to match image */}
      <Popup open={!!successData} onClose={() => setSuccessData(null)} modal nested>
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
          <h2 className="text-xl font-bold text-green-600 mb-4">
            <MoneyIcon style={{ verticalAlign: 'middle', marginRight: '8px' }} />
            {successData?.message || "Success!"}
          </h2>
          
          {successData && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-3">Transaction Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">IPD:</span>
                  <span className="text-gray-800">{formatCurrency(successData.ipd)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">OPD:</span>
                  <span className="text-gray-800">{formatCurrency(successData.opd)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Salary Advanced:</span>
                  <span className="text-gray-800">{formatCurrency(successData.salaryAdvanced)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Others:</span>
                  <span className="text-gray-800">{formatCurrency(successData.others)}</span>
                </div>
                <div className="flex justify-between border-t pt-2 mt-2">
                  <span className="text-gray-600 font-medium">Total:</span>
                  <span className="text-gray-800 font-semibold">
                    {formatCurrency(successData.total)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Recovery From Salary:</span>
                  <span className="text-gray-800">{formatCurrency(successData.recoveryFromSalary)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Previous Balance:</span>
                  <span className="text-gray-800">{formatCurrency(successData.previousBalance)}</span>
                </div>
                <div className="flex justify-between border-t pt-2 mt-2">
                  <span className="text-gray-600 font-medium">New Balance:</span>
                  <span className="text-gray-800 font-semibold">
                    {formatCurrency(successData.totalBalance)}
                  </span>
                </div>
              </div>
              
              <div className="mt-6 flex justify-center pt-4">
                <button
                  onClick={() => setSuccessData(null)}
                  className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  OK
                </button>
              </div>
            </div>
          )}
        </div>
      </Popup>

      <div className="flex items-center justify-between mb-5 gap-2.5">
        <button
          onClick={() => window.history.back()}
          className="bg-orange-500 hover:bg-blue-500 text-white px-4 py-2 rounded shadow font-medium"
        >
          &larr; Back
        </button>

        <h1 className="flex-grow text-center text-2xl font-semibold text-gray-800">
          Advance Management 
        </h1>

        <div className="flex gap-2">
          <button
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded shadow font-medium flex items-center gap-1"
            onClick={() => setIsAddPopupOpen(true)}
          >
            <AddIcon style={{ fontSize: '1rem' }} />
            Add Advance
          </button>
          <button
            className="bg-orange-500 hover:bg-blue-500 text-white px-4 py-2 rounded shadow font-medium"
            onClick={downloadExcel}
          >
            Download Excel
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-white shadow-md rounded-lg">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-blue-500 text-white">
              <th className="p-3 text-left">Sr. No</th>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-center">Privious Balance</th>
              <th className="p-3 text-center">IPD</th>
              <th className="p-3 text-center">OPD</th>
              <th className="p-3 text-center">Sal Adv</th>
              <th className="p-3 text-center">Others</th>
              <th className="p-3 text-center">Total Adv</th>
              <th className="p-3 text-center">Recovery from Salary</th>
              <th className="p-3 text-center">Balance</th>
              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentAdvances.length > 0 ? (
              currentAdvances.map((advance, index) => {
                const totalAdvance = (Number(advance.ipd) || 0) + 
                                    (Number(advance.opd) || 0) + 
                                    (Number(advance.salaryAdvanced) || 0) + 
                                    (Number(advance.others) || 0);
                const balance = (Number(advance.previousBalance) || 0) + totalAdvance - (Number(advance.recoveryFromSalary) || 0);
                
                return (
                  <tr key={advance.allocationId} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="p-3">{firstIndex + index + 1}</td>
                    <td className="p-3">
                      {advance.employee ? 
                        `${advance.employee.employeeFirstName} ${advance.employee.employeeLastName}` : 
                        'N/A'}
                    </td>
                    <td className="p-3 text-right">{formatCurrency(advance.previousBalance)}</td>
                    <td className="p-3 text-right">{formatCurrency(advance.ipd)}</td>
                    <td className="p-3 text-right">{formatCurrency(advance.opd)}</td>
                    <td className="p-3 text-right">{formatCurrency(advance.salaryAdvanced)}</td>
                    <td className="p-3 text-right">{formatCurrency(advance.others)}</td>
                    <td className="p-3 text-right font-semibold">{formatCurrency(totalAdvance)}</td>
                    <td className="p-3 text-right">{formatCurrency(advance.recoveryFromSalary)}</td>
                    <td className="p-3 text-right font-semibold">{formatCurrency(balance)}</td>
                    <td className="p-3 flex justify-center gap-2">
                      <button 
                        className="bg-teal-500 hover:bg-teal-600 text-white px-3 py-1 rounded transition-colors text-sm"
                        onClick={() => setViewPopup({ isOpen: true, advance: {...advance, totalAdvance, balance} })}
                      >
                        View
                      </button>
                      <button 
                        className="bg-yellow-400 hover:bg-yellow-500 text-black px-3 py-1 rounded transition-colors text-sm"
                        onClick={() => setEditPopup({ isOpen: true, advance: {...advance} })}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="11" className="text-center italic p-5 text-gray-500">
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Updated Pagination Controls */}
      <div className="flex justify-center items-center gap-3 mt-4">
        <button
          className={`bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={handlePrev} 
          disabled={currentPage === 1}
        >
          Previous
        </button>
        <div className="flex gap-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-3 py-1 rounded ${currentPage === page ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
            >
              {page}
            </button>
          ))}
        </div>
        <button
          className={`bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded ${currentPage === totalPages || totalPages === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={handleNext} 
          disabled={currentPage === totalPages || totalPages === 0}
        >
          Next
        </button>
      </div>

      {/* View Advance Popup */}
      <Popup open={viewPopup.isOpen} onClose={() => setViewPopup({ isOpen: false, advance: null })} modal nested>
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-3xl">
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <h2 className="text-2xl font-bold text-gray-800">
              <MoneyIcon style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Advance Details
            </h2>
            <button 
              onClick={() => setViewPopup({ isOpen: false, advance: null })}
              className="text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {viewPopup.advance && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Information Section */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">Basic Information</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">ID:</span>
                      <span className="text-gray-800">{viewPopup.advance.allocationId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Date:</span>
                      <span className="text-gray-800">{viewPopup.advance.advanceAmountDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Employee:</span>
                      <span className="text-gray-800">
                        {viewPopup.advance.employee ? 
                          `${viewPopup.advance.employee.employeeFirstName} ${viewPopup.advance.employee.employeeLastName}` : 
                          'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Amount Details Section */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">Amount Details</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Previous Balance:</span>
                      <span className="text-gray-800">{formatCurrency(viewPopup.advance.previousBalance)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">IPD:</span>
                      <span className="text-gray-800">{formatCurrency(viewPopup.advance.ipd)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">OPD:</span>
                      <span className="text-gray-800">{formatCurrency(viewPopup.advance.opd)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Salary Advanced:</span>
                      <span className="text-gray-800">{formatCurrency(viewPopup.advance.salaryAdvanced)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Others:</span>
                      <span className="text-gray-800">{formatCurrency(viewPopup.advance.others)}</span>
                    </div>
                    <div className="flex justify-between border-t pt-2 mt-2">
                      <span className="text-gray-600 font-medium">Total Advance:</span>
                      <span className="text-gray-800 font-semibold">
                        {formatCurrency(viewPopup.advance.totalAdvance)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Recovery From Salary:</span>
                      <span className="text-gray-800">{formatCurrency(viewPopup.advance.recoveryFromSalary)}</span>
                    </div>
                    <div className="flex justify-between border-t pt-2 mt-2">
                      <span className="text-gray-600 font-medium">Balance:</span>
                      <span className="text-gray-800 font-bold">
                        {formatCurrency(viewPopup.advance.balance)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Remarks */}
                <div className="md:col-span-2 bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">Remarks</h3>
                  <p className="text-gray-800 whitespace-pre-wrap">
                    {viewPopup.advance.remarks || "No remarks provided"}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <div className="mt-6 flex justify-end border-t pt-4">
            <button
              onClick={() => setViewPopup({ isOpen: false, advance: null })}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </Popup>

      {/* Edit Advance Popup */}
      <Popup open={editPopup.isOpen} onClose={() => setEditPopup({ isOpen: false, advance: null })} modal nested>
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
          <h2 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2">
            <MoneyIcon style={{ verticalAlign: 'middle', marginRight: '8px' }} />
            Edit Advance
          </h2>
          {editPopup.advance && (
            <form onSubmit={handleUpdate}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Date</label>
                  <input
                    type="date"
                    name="advanceAmountDate"
                    value={editPopup.advance.advanceAmountDate}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      advance: { ...editPopup.advance, advanceAmountDate: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Employee</label>
                  <select
                    name="employeeId"
                    value={editPopup.advance.employee?.employeeId || ""}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      advance: { 
                        ...editPopup.advance, 
                        employee: { 
                          ...editPopup.advance.employee, 
                          employeeId: e.target.value 
                        } 
                      }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                    disabled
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
                  <label className="block text-sm font-medium text-gray-700">Previous Balance</label>
                  <input
                    type="text"
                    value={formatCurrency(editPopup.advance.previousBalance)}
                    className="w-full p-2 border border-gray-300 rounded bg-gray-100"
                    readOnly
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">IPD Amount</label>
                  <input
                    type="number"
                    name="ipd"
                    value={editPopup.advance.ipd || ""}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      advance: { ...editPopup.advance, ipd: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">OPD Amount</label>
                  <input
                    type="number"
                    name="opd"
                    value={editPopup.advance.opd || ""}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      advance: { ...editPopup.advance, opd: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Salary Advanced</label>
                  <input
                    type="number"
                    name="salaryAdvanced"
                    value={editPopup.advance.salaryAdvanced || ""}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      advance: { ...editPopup.advance, salaryAdvanced: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Others</label>
                  <input
                    type="number"
                    name="others"
                    value={editPopup.advance.others || ""}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      advance: { ...editPopup.advance, others: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Recovery From Salary</label>
                  <input
                    type="number"
                    name="recoveryFromSalary"
                    value={editPopup.advance.recoveryFromSalary || ""}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      advance: { ...editPopup.advance, recoveryFromSalary: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Remarks</label>
                  <textarea
                    name="remarks"
                    value={editPopup.advance.remarks || ""}
                    onChange={(e) => setEditPopup({
                      ...editPopup,
                      advance: { ...editPopup.advance, remarks: e.target.value }
                    })}
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows="3"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setEditPopup({ isOpen: false, advance: null })}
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

      {/* Add Advance Popup */}
      <Popup open={isAddPopupOpen} onClose={() => setIsAddPopupOpen(false)} modal nested>
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
          <h2 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2">
            <MoneyIcon style={{ verticalAlign: 'middle', marginRight: '8px' }} />
            Add New Advance
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Date</label>
                <input
                  type="date"
                  name="advanceAmountDate"
                  value={newAdvance.advanceAmountDate}
                  onChange={(e) => setNewAdvance({
                    ...newAdvance,
                    advanceAmountDate: e.target.value
                  })}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Employee</label>
                <select
                  name="employeeId"
                  value={newAdvance.employeeId || ""}
                  onChange={(e) => setNewAdvance({
                    ...newAdvance,
                    employeeId: e.target.value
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
                <label className="block text-sm font-medium text-gray-700">IPD Amount</label>
                <input
                  type="number"
                  name="ipd"
                  value={newAdvance.ipd || ""}
                  onChange={(e) => setNewAdvance({
                    ...newAdvance,
                    ipd: e.target.value
                  })}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  step="0.01"
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">OPD Amount</label>
                <input
                  type="number"
                  name="opd"
                  value={newAdvance.opd || ""}
                  onChange={(e) => setNewAdvance({
                    ...newAdvance,
                    opd: e.target.value
                  })}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  step="0.01"
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Salary Advanced</label>
                <input
                  type="number"
                  name="salaryAdvanced"
                  value={newAdvance.salaryAdvanced || ""}
                  onChange={(e) => setNewAdvance({
                    ...newAdvance,
                    salaryAdvanced: e.target.value
                  })}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  step="0.01"
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Others</label>
                <input
                  type="number"
                  name="others"
                  value={newAdvance.others || ""}
                  onChange={(e) => setNewAdvance({
                    ...newAdvance,
                    others: e.target.value
                  })}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  step="0.01"
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Recovery From Salary</label>
                <input
                  type="number"
                  name="recoveryFromSalary"
                  value={newAdvance.recoveryFromSalary || ""}
                  onChange={(e) => setNewAdvance({
                    ...newAdvance,
                    recoveryFromSalary: e.target.value
                  })}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  step="0.01"
                  min="0"
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="block text-sm font-medium text-gray-700">Remarks</label>
                <textarea
                  name="remarks"
                  value={newAdvance.remarks || ""}
                  onChange={(e) => setNewAdvance({
                    ...newAdvance,
                    remarks: e.target.value
                  })}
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
                Add Advance
              </button>
            </div>
          </form>
        </div>
      </Popup>
    </div>
  );
};

export default AdvanceDashboard;