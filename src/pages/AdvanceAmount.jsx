import React, { useEffect, useState } from "react";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";
import httpClient from '../Api/axios';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { AttachMoney as MoneyIcon } from '@mui/icons-material';

const AdvanceAmount = () => {
  const [advances, setAdvances] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;
  const [isAddPopupOpen, setIsAddPopupOpen] = useState(false);
  const [viewPopup, setViewPopup] = useState({ isOpen: false, advance: null });
  const [editPopup, setEditPopup] = useState({ isOpen: false, advance: null });
  const [employees, setEmployees] = useState([]);
  const [newAdvance, setNewAdvance] = useState({
    advanceAmountDate: "",
    ipd: "",
    opd: "",
    salaryAdvanced: "",
    others: "",
    recoveryFromSalary: "",
    remarks: "",
    employeeId: null
  });
  const [successData, setSuccessData] = useState(null);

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
      ID: advance.allocationId,
      Date: advance.advanceAmountDate,
      Employee: `${advance.employee?.employeeFirstName} ${advance.employee?.employeeLastName}`,
      IPD: advance.ipd,
      OPD: advance.opd,
      'Salary Advanced': advance.salaryAdvanced,
      Others: advance.others,
      'Recovery From Salary': advance.recoveryFromSalary,
      'Previous Balance': advance.previousBalance,
      'Total Balance': advance.totalBalance,
      Remarks: advance.remarks
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "AdvanceAllocations");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "AdvanceAllocations.xlsx");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'employeeId') {
      setNewAdvance(prev => ({ ...prev, [name]: Number(value) }));
    } else {
      setNewAdvance(prev => ({ ...prev, [name]: value }));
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
        advanceAmountDate: "",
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

  const deleteAdvance = async (allocationId) => {
    if (window.confirm("Are you sure you want to delete this advance allocation?")) {
      try {
        await httpClient.delete(`/AdvanceAllocation/delete/${allocationId}`);
        alert("Advance deleted successfully!");
        fetchAdvances();

        if ((advances.length - 1) % recordsPerPage === 0 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      } catch (error) {
        console.error("Error deleting advance:", error.response?.data || error);
        alert("Failed to delete advance. Please try again.");
      }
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
      {/* Success Message Popup */}
      <Popup open={!!successData} onClose={() => setSuccessData(null)} modal nested>
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <h2 className="text-xl font-bold text-green-600">
              <MoneyIcon style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              {successData?.message || "Success!"}
            </h2>
            <button 
              onClick={() => setSuccessData(null)}
              className="text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {successData && (
            <div className="space-y-4">
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">Transaction Details</h3>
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
              </div>
              
              <div className="mt-6 flex justify-end border-t pt-4">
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
          <MoneyIcon style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          Advance Amount Management
        </h1>

        <button
          className="bg-orange-500 hover:bg-blue-500 text-white px-4 py-2 rounded shadow font-medium"
          onClick={() => setIsAddPopupOpen(true)}
        >
          Add Advance
        </button>
      </div>

      <table className="w-full border-collapse mb-8 bg-white shadow-md">
        <thead>
          <tr>
            <th className="p-4 bg-blue-500 text-white">ID</th>
            <th className="p-4 bg-blue-500 text-white">Employee</th>
            <th className="p-4 bg-blue-500 text-white">Date</th>
            <th className="p-4 bg-blue-500 text-white">Total</th>
            <th className="p-4 bg-blue-500 text-white">Balance</th>
            <th className="p-4 bg-blue-500 text-white">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentAdvances.length > 0 ? (
            currentAdvances.map((advance) => {
              const total = (Number(advance.ipd) || 0) + 
                            (Number(advance.opd) || 0) + 
                            (Number(advance.salaryAdvanced) || 0) + 
                            (Number(advance.others) || 0);
              return (
                <tr key={advance.allocationId} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-4">{advance.allocationId}</td>
                  <td className="p-4">
                    {advance.employee ? 
                      `${advance.employee.employeeFirstName} ${advance.employee.employeeLastName}` : 
                      'N/A'}
                  </td>
                  <td className="p-4">{advance.advanceAmountDate}</td>
                  <td className="p-4 font-semibold">{formatCurrency(total)}</td>
                  <td className="p-4">{formatCurrency(advance.balance)}</td>
                  <td className="p-4 flex gap-2">
                    <button 
                      className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded transition-colors"
                      onClick={() => setViewPopup({ isOpen: true, advance })}
                    >
                      View
                    </button>
                    <button 
                      className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded transition-colors"
                      onClick={() => setEditPopup({ isOpen: true, advance: {...advance} })}
                    >
                      Edit
                    </button>
                    <button 
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors"
                      onClick={() => deleteAdvance(advance.allocationId)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr><td colSpan="9" className="text-center italic p-5 text-gray-500">No records found.</td></tr>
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
     

          {/* Add Advance Popup */}
<Popup open={isAddPopupOpen} onClose={() => setIsAddPopupOpen(false)} modal nested>
  <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
    <h2 className="text-xl font-bold mb-4 text-gray-800 border-b pb-2">
      <MoneyIcon style={{ verticalAlign: 'middle', marginRight: '8px' }} />
      Add New Advance
    </h2>

    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">

        {/* Date */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Date</label>
          <input
            type="date"
            name="advanceAmountDate"
            value={newAdvance.advanceAmountDate}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        {/* Employee Selection */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Employee</label>
          <select
            name="employeeId"
            value={newAdvance.employeeId || ""}
            onChange={async (e) => {
              handleInputChange(e); // ✅ update selected employee in state
              const selectedEmpId = e.target.value;

              if (selectedEmpId) {
                try {
                  // ✅ Fetch Previous Balance for selected employee
                  const response = await fetch(`http://localhost:9696/AdvanceAllocation/previousBalance/${selectedEmpId}`);
                  const data = await response.json();

                  // ✅ Set Previous Balance
                  setNewAdvance(prev => ({
                    ...prev,
                    previousBalance: data.previousBalance || 0
                  }));
                } catch (error) {
                  console.error("❌ Error fetching previous balance:", error);
                  setNewAdvance(prev => ({
                    ...prev,
                    previousBalance: 0
                  }));
                }
              } else {
                // ✅ Reset previous balance if no employee is selected
                setNewAdvance(prev => ({
                  ...prev,
                  previousBalance: 0
                }));
              }
            }}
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

        {/* Amount Fields */}
        {["ipd", "opd", "salaryAdvanced", "others", "recoveryFromSalary"].map((field, index) => (
          <div className="space-y-2" key={index}>
            <label className="block text-sm font-medium text-gray-700">
              {field === "ipd" ? "IPD Amount" :
               field === "opd" ? "OPD Amount" :
               field === "salaryAdvanced" ? "Salary Advanced" :
               field === "others" ? "Others" :
               "Recovery From Salary"}
            </label>
            <input
              type="number"
              name={field}
              value={newAdvance[field]}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              step="0.01"
              min="0"
            />
          </div>
        ))}

        {/* ✅ Previous Balance (Auto-filled, Read-Only) */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Previous Balance</label>
          <input
            type="text"
            value={newAdvance.previousBalance !== undefined ? `₹${newAdvance.previousBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : "₹0.00"}
            readOnly
            className="w-full p-2 border border-gray-300 rounded bg-gray-100"
          />
        </div>

        {/* ✅ New Balance (Calculated Live) */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">New Balance</label>
          <input
            type="text"
            value={`₹${(
              ((Number(newAdvance.ipd) || 0) +
              (Number(newAdvance.opd) || 0) +
              (Number(newAdvance.salaryAdvanced) || 0) +
              (Number(newAdvance.others) || 0) -
              (Number(newAdvance.recoveryFromSalary) || 0)) +
              (Number(newAdvance.previousBalance) || 0)
            ).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
            readOnly
            className="w-full p-2 border border-gray-300 rounded bg-gray-100"
          />
        </div>

        {/* Remarks */}
        <div className="md:col-span-2 space-y-2">
          <label className="block text-sm font-medium text-gray-700">Remarks</label>
          <textarea
            name="remarks"
            value={newAdvance.remarks}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows="3"
          />
        </div>
      </div>

      {/* Buttons */}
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
          
          {/* ✅ Basic Information Section */}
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

          {/* ✅ Amount Details Section */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">Amount Details</h3>
            <div className="space-y-3">

              {/* IPD, OPD, Salary Advanced, Others */}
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

              {/* ✅ Total */}
              <div className="flex justify-between border-t pt-2 mt-2">
                <span className="text-gray-600 font-medium">Total:</span>
                <span className="text-gray-800 font-semibold">
                  {formatCurrency(
                    (Number(viewPopup.advance.ipd) || 0) + 
                    (Number(viewPopup.advance.opd) || 0) + 
                    (Number(viewPopup.advance.salaryAdvanced) || 0) + 
                    (Number(viewPopup.advance.others) || 0)
                  )}
                </span>
              </div>

              {/* ✅ Recovery */}
              <div className="flex justify-between">
                <span className="text-gray-600 font-medium">Recovery From Salary:</span>
                <span className="text-gray-800">{formatCurrency(viewPopup.advance.recoveryFromSalary)}</span>
              </div>

              {/* ✅ Net Total = Total - Recovery */}
              <div className="flex justify-between border-t pt-2 mt-2">
                <span className="text-gray-600 font-medium">Net Total:</span>
                <span className="text-gray-800 font-semibold">
                  {formatCurrency(
                    ((Number(viewPopup.advance.ipd) || 0) +
                    (Number(viewPopup.advance.opd) || 0) +
                    (Number(viewPopup.advance.salaryAdvanced) || 0) +
                    (Number(viewPopup.advance.others) || 0)) -
                    (Number(viewPopup.advance.recoveryFromSalary) || 0)
                  )}
                </span>
              </div>

              {/* ✅ Previous Balance */}
              <div className="flex justify-between">
                <span className="text-gray-600 font-medium">Previous Balance:</span>
                <span className="text-gray-800">{formatCurrency(viewPopup.advance.previousBalance)}</span>
              </div>

              {/* ✅ New Balance = Net Total + Previous Balance */}
              <div className="flex justify-between border-t pt-2 mt-2">
                <span className="text-gray-600 font-medium">New Balance:</span>
                <span className="text-gray-800 font-bold">
                  {formatCurrency(
                    (((Number(viewPopup.advance.ipd) || 0) +
                    (Number(viewPopup.advance.opd) || 0) +
                    (Number(viewPopup.advance.salaryAdvanced) || 0) +
                    (Number(viewPopup.advance.others) || 0)) -
                    (Number(viewPopup.advance.recoveryFromSalary) || 0)) +
                    (Number(viewPopup.advance.previousBalance) || 0)
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* ✅ Remarks */}
          <div className="md:col-span-2 bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b pb-1">Remarks</h3>
            <p className="text-gray-800 whitespace-pre-wrap">
              {viewPopup.advance.remarks || "No remarks provided"}
            </p>
          </div>
        </div>
      </div>
    )}
    
    {/* Close Button */}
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
                    value={editPopup.advance.ipd}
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
                    value={editPopup.advance.opd}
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
                    value={editPopup.advance.salaryAdvanced}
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
                    value={editPopup.advance.others}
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
                    value={editPopup.advance.recoveryFromSalary}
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
                    value={editPopup.advance.remarks}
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
    </div>
  );
};

export default AdvanceAmount;