import React, { useEffect, useState } from "react";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";
import httpClient from '../Api/axios';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

// EmployeeFinancialAdd Component
const EmployeeFinancialAdd = ({ isOpen, setIsOpen, onFinancialAdded }) => {
  const initialState = {
    empOTGross: "",
    empBasic: "",
    empDA: "",
    empDiffDAPreviousMonth: "",
    empHRAAllowance: "",
    empOtherAllowance: "",
    empProfessionalTax: "",
    labour: "",
    advanceAmount: "",
    // ipd: "",
    // opd: "",
    // salaryAdvanced: "",
    // others: "",
    employeeId: "",
  };

  const [financial, setFinancial] = useState(initialState);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await httpClient.get("/Employee/getAllEmployees");
        setEmployees(res.data || []);
      } catch (error) {
        console.error("Error fetching employees:", error);
      }
    };

    if (isOpen) {
      fetchEmployees();
    }
  }, [isOpen]);

  const handleChange = (e) => {
    setFinancial({ ...financial, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...financial,
        employee: { employeeId: parseInt(financial.employeeId) },
      };
      delete payload.employeeId;

      await httpClient.post("/EmployeeFinancial/addEmployeeFinancial", payload);

      alert("Employee Financial data added successfully!");
      setIsOpen(false);
      setFinancial(initialState);
      if (onFinancialAdded) {
        onFinancialAdded();
      }
    } catch (error) {
      console.error("Error adding financial data:", error.response?.data || error);
      alert("Failed to add employee financial data.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-content">
        <h2 className="modal-title">Add Employee Financial</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          {/* Employee Dropdown */}
          <div className="input-container">
            <label>Employee</label>
            <select
              name="employeeId"
              value={financial.employeeId}
              onChange={handleChange}
              required
            >
              <option value="">Select Employee</option>
              {employees.map((emp) => (
                <option key={emp.employeeId} value={emp.employeeId}>
                  {emp.employeeFirstName} {emp.employeeLastName}
                </option>
              ))}
            </select>
          </div>

          {/* Financial Fields */}
          {[
            {label: "OT Gross", name: "empOTGross"},
            {label: "Basic", name: "empBasic"},
            {label: "DA", name: "empDA"},
            {label: "Diff DA Previous Month", name: "empDiffDAPreviousMonth"},
            {label: "HRA Allowance", name: "empHRAAllowance"},
            {label: "Other Allowance", name: "empOtherAllowance"},
            {label: "Professional Tax", name: "empProfessionalTax"},
            {label: "Labour", name: "labour"},
            {label: "Advance Amount", name: "advanceAmount"},
            // {label: "IPD", name: "ipd"},
            // {label: "OPD", name: "opd"},
            // {label: "Salary Advanced", name: "salaryAdvanced"},
            // {label: "Others", name: "others"}
          ].map((field, idx) => (
            <div className="input-container" key={idx}>
              <label>{field.label}</label>
              <input
                type="number"
                name={field.name}
                value={financial[field.name]}
                onChange={handleChange}
                step="0.01"
                required
              />
            </div>
          ))}

          {/* Buttons */}
          <div className="button-group">
            <button type="submit" className="btn btn-success">Add Financial</button>
            <button type="button" className="btn btn-cancel" onClick={() => setIsOpen(false)}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// EmployeeFinancialEdit Component
const EmployeeFinancialEdit = ({ isOpen, setIsOpen, financialData, onFinancialUpdated }) => {
  const initialState = {
    empFinancialId: "",
    empOTGross: "",
    empBasic: "",
    empDA: "",
    empDiffDAPreviousMonth: "",
    empHRAAllowance: "",
    empOtherAllowance: "",
    empProfessionalTax: "",
    labour: "",
    advanceAmount: "",
    // ipd: "",
    // opd: "",
    // salaryAdvanced: "",
    // others: "",
    employeeId: "",
  };

  const [financial, setFinancial] = useState(initialState);
  const [employees, setEmployees] = useState([]);

  // Fetch employees
  useEffect(() => {
    if (!isOpen) return;
    const fetchEmployees = async () => {
      try {
        const res = await httpClient.get("/Employee/getAllEmployees");
        setEmployees(res.data || []);
      } catch (err) {
        console.error("Error fetching employees:", err);
      }
    };
    fetchEmployees();
  }, [isOpen]);

  // Populate form with previous data
  useEffect(() => {
    if (isOpen && financialData) {
      const populatedData = {
        empFinancialId: financialData.empFinancialId ?? "",
        empOTGross: financialData.empOTGross ?? "",
        empBasic: financialData.empBasic ?? "",
        empDA: financialData.empDA ?? "",
        empDiffDAPreviousMonth: financialData.empDiffDAPreviousMonth ?? "",
        empHRAAllowance: financialData.empHRAAllowance ?? "",
        empOtherAllowance: financialData.empOtherAllowance ?? "",
        empProfessionalTax: financialData.empProfessionalTax ?? "",
        labour: financialData.labour ?? "",
        advanceAmount: financialData.advanceAmount ?? "",
        // ipd: financialData.ipd ?? "",
        // opd: financialData.opd ?? "",
        // salaryAdvanced: financialData.salaryAdvanced ?? "",
        // others: financialData.others ?? "",
        employeeId: financialData.employee?.employeeId ?? "",
      };
      console.log("Populating edit form with:", populatedData);
      setFinancial(populatedData);
    } else if (!isOpen) {
      setFinancial(initialState);
    }
  }, [isOpen, financialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFinancial((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        empFinancialId: financial.empFinancialId,
        empOTGross: parseFloat(financial.empOTGross),
        empBasic: parseFloat(financial.empBasic),
        empDA: parseFloat(financial.empDA),
        empDiffDAPreviousMonth: parseFloat(financial.empDiffDAPreviousMonth),
        empHRAAllowance: parseFloat(financial.empHRAAllowance),
        empOtherAllowance: parseFloat(financial.empOtherAllowance),
        empProfessionalTax: parseFloat(financial.empProfessionalTax),
        labour: parseFloat(financial.labour),
        advanceAmount: parseFloat(financial.advanceAmount),
        // ipd: parseFloat(financial.ipd),
        // opd: parseFloat(financial.opd),
        // salaryAdvanced: parseFloat(financial.salaryAdvanced),
        // others: parseFloat(financial.others),
        employee: { employeeId: parseInt(financial.employeeId) },
      };
      await httpClient.put(`/EmployeeFinancial/updateEmployeeFinancial/${financial.empFinancialId}`, payload);
      alert("Employee financial data updated successfully!");
      setIsOpen(false);
      onFinancialUpdated && onFinancialUpdated();
    } catch (err) {
      console.error("Error updating financial data:", err.response?.data || err);
      alert("Failed to update employee financial data.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>Edit Employee Financial Details</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          {[
            { label: "OT Gross", name: "empOTGross" },
            { label: "Basic", name: "empBasic" },
            { label: "DA", name: "empDA" },
            { label: "Diff DA Previous Month", name: "empDiffDAPreviousMonth" },
            { label: "HRA Allowance", name: "empHRAAllowance" },
            { label: "Other Allowance", name: "empOtherAllowance" },
            { label: "Professional Tax", name: "empProfessionalTax" },
            { label: "Labour", name: "labour" },
            { label: "Advance Amount", name: "advanceAmount" },
            // { label: "IPD", name: "ipd" },
            // { label: "OPD", name: "opd" },
            // { label: "Salary Advanced", name: "salaryAdvanced" },
            // { label: "Others", name: "others" },
          ].map(({ label, name }) => (
            <div key={name} className="input-container">
              <label>{label}</label>
              <input
                type="number"
                name={name}
                value={financial[name] || ""}
                onChange={handleChange}
                step="0.01"
                required
              />
            </div>
          ))}

          <div className="input-container">
            <label>Employee</label>
            <select
              name="employeeId"
              value={financial.employeeId}
              onChange={handleChange}
              required
            >
              <option value="">Select Employee</option>
              {employees.map((emp) => (
                <option key={emp.employeeId} value={emp.employeeId}>
                  {emp.employeeFirstName} {emp.employeeLastName}
                </option>
              ))}
            </select>
          </div>

          <div className="button-group">
            <button type="submit" className="btn btn-success">Update</button>
            <button type="button" className="btn btn-cancel" onClick={() => setIsOpen(false)}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// EmployeeFinancialView Component
const EmployeeFinancialView = ({ viewPopup, setViewPopup }) => {
  const { isOpen, record } = viewPopup;

  if (!isOpen || !record) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content-view p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4 employee-view-title">Financial Record Details</h2>

        <div className="employee-details-grid">
          {/* Employee Info */}
          <div className="detail-section">
            <h3 className="section-title">Employee Info</h3>
            <ul className="detail-list">
              <li><strong>Employee ID:</strong> {record?.employee?.employeeId || "N/A"}</li>
              <li><strong>Employee Name:</strong> {`${record?.employee?.employeeFirstName || ""} ${record?.employee?.employeeLastName || ""}`.trim() || "N/A"}</li>
            </ul>
          </div>

          {/* Financial Info */}
          <div className="detail-section">
            <h3 className="section-title">Financial Details</h3>
            <ul className="detail-list">
              <li><strong>OT Gross:</strong> {record.empOTGross || "N/A"}</li>
              <li><strong>Basic:</strong> {record.empBasic || "N/A"}</li>
              <li><strong>DA:</strong> {record.empDA || "N/A"}</li>
              <li><strong>Diff DA Previous Month:</strong> {record.empDiffDAPreviousMonth || "N/A"}</li>
              <li><strong>HRA Allowance:</strong> {record.empHRAAllowance || "N/A"}</li>
              <li><strong>Other Allowance:</strong> {record.empOtherAllowance || "N/A"}</li>
              <li><strong>Professional Tax:</strong> {record.empProfessionalTax || "N/A"}</li>
              <li><strong>Labour:</strong> {record.labour || "N/A"}</li>
              <li><strong>Advance Amount:</strong> {record.advanceAmount || "N/A"}</li>
              {/* <li><strong>IPD:</strong> {record.ipd || "N/A"}</li>
              <li><strong>OPD:</strong> {record.opd || "N/A"}</li>
              <li><strong>Salary Advanced:</strong> {record.salaryAdvanced || "N/A"}</li>
              <li><strong>Others:</strong> {record.others || "N/A"}</li> */}
            </ul>
          </div>
        </div>

        <button
          className="close-button mt-4"
          onClick={() => setViewPopup({ isOpen: false, record: null })}
        >
          Close
        </button>
      </div>
    </div>
  );
};

// Main EmployeeFinancial Component
const EmployeeFinancial = () => {
  const [financialRecords, setFinancialRecords] = useState([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;

  // Popups state
  const [isAddPopupOpen, setIsAddPopupOpen] = useState(false);
  const [viewPopup, setViewPopup] = useState({ isOpen: false, record: null });
  const [editPopup, setEditPopup] = useState({ isOpen: false, record: null });

  // Fetch records
  const fetchFinancialRecords = async () => {
    try {
      const resp = await httpClient.get('/EmployeeFinancial/getAllEmployeeFinancials');
      setFinancialRecords(resp.data);
    } catch (err) {
      console.error("Error fetching financial records:", err);
      alert("Failed to fetch records. Please try again later.");
    }
  };

  useEffect(() => {
    fetchFinancialRecords();
  }, []);

  // Pagination calculations
  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const currentRecords = financialRecords.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(financialRecords.length / recordsPerPage);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(prev => prev - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
  };

  // Download Excel
  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(financialRecords);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "EmployeeFinancial");
    const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    saveAs(blob, "EmployeeFinancials.xlsx");
  };

  // Add & Update handlers
  const handleAdded = () => {
    fetchFinancialRecords();
    setIsAddPopupOpen(false);
  };

  const handleUpdated = () => {
    fetchFinancialRecords();
    setEditPopup({ isOpen: false, record: null });
  };

  // Delete handler
  const deleteRecord = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this record?");
    if (!confirmDelete) return;

    try {
      await httpClient.delete(`/EmployeeFinancial/deleteEmployeeFinancial/${id}`);
      alert("Record deleted successfully!");
      const newLength = financialRecords.length - 1;
      const newTotalPages = Math.ceil(newLength / recordsPerPage);
      if (currentPage > newTotalPages && currentPage > 1) {
        setCurrentPage(prev => prev - 1);
      } else {
        fetchFinancialRecords();
      }
    } catch (err) {
      console.error("Error deleting record:", err.response || err);
      alert("Failed to delete record. Please try again.");
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen font-sans">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={() => window.history.back()}
          className="bg-[#f97316] hover:bg-[#007bff] text-white px-4 py-2 rounded"
        >
          &larr; Back
        </button>
        <h1 className="text-2xl font-semibold text-center flex-grow">Employee Financial Records</h1>
        <button
          onClick={() => setIsAddPopupOpen(true)}
          className="bg-[#f97316] hover:bg-[#007bff] text-white px-4 py-2 rounded"
        >
          Add Record
        </button>
      </div>

      {/* Table */}
      <table className="w-full border-collapse mb-8 bg-white shadow-md">
        <thead>
          <tr className="bg-[#007bff] text-white">
            <th className="p-4 text-left bg-blue-500">Emp ID</th>
            <th className="p-4 text-left bg-blue-500">First Name</th>
            <th className="p-4 text-left bg-blue-500">Last Name</th>
            <th className="p-4 text-left bg-blue-500">OT Gross</th>
            <th className="p-4 text-left bg-blue-500">Basic</th>
            <th className="p-4 text-left bg-blue-500">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentRecords.length ? (
            currentRecords.map((record) => (
              <tr key={record.empFinancialId} className="border-b">
                <td className="p-4">{record.employee?.employeeId || "N/A"}</td>
                <td className="p-4">{record.employee?.employeeFirstName || "N/A"}</td>
                <td className="p-4">{record.employee?.employeeLastName || "N/A"}</td>
                <td className="p-4">{record.empOTGross}</td>
                <td className="p-4">{record.empBasic}</td>
                <td className="p-4 flex gap-2">
                  <button
                    className="bg-[#17a2b8] hover:bg-[#138496] text-white px-4 py-2 rounded"
                    onClick={() => setViewPopup({ isOpen: true, record })}
                  >
                    View
                  </button>
                  <button
                    className="bg-[#ffc107] hover:bg-[#e0a800] text-black px-4 py-2 rounded"
                    onClick={() => setEditPopup({ isOpen: true, record })}
                  >
                    Edit
                  </button>
                  <button
                    className="bg-[#dc3545] hover:bg-[#c82333] text-white px-4 py-2 rounded"
                    onClick={() => deleteRecord(record.empFinancialId)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="p-5 text-center italic text-gray-500">
                No records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex justify-center gap-2">
        <button
          disabled={currentPage === 1}
          onClick={handlePrev}
          className="bg-[#007bff] hover:bg-[#0056b3] text-white px-4 py-2 rounded disabled:bg-gray-300"
        >
          Previous
        </button>
        <span className="font-semibold text-gray-800">
          Page {currentPage} of {totalPages || 1}
        </span>
        <button
          disabled={currentPage === totalPages || totalPages === 0}
          onClick={handleNext}
          className="bg-[#007bff] hover:bg-[#0056b3] text-white px-4 py-2 rounded disabled:bg-gray-300"
        >
          Next
        </button>
      </div>

      {/* Download Excel */}
      <div className="mt-6 flex justify-center">
        <button
          onClick={downloadExcel}
          className="bg-[#f97316] hover:bg-[#007bff] text-white px-6 py-2 rounded"
        >
          Download Excel
        </button>
      </div>

      {/* Popups */}
      <Popup open={isAddPopupOpen} onClose={() => setIsAddPopupOpen(false)} modal nested>
        <EmployeeFinancialAdd
          isOpen={isAddPopupOpen}
          setIsOpen={setIsAddPopupOpen}
          onFinancialAdded={handleAdded}
        />
      </Popup>

      <Popup
        open={viewPopup.isOpen}
        onClose={() => setViewPopup({ isOpen: false, record: null })}
        modal nested
      >
        <EmployeeFinancialView
          viewPopup={viewPopup}
          setViewPopup={setViewPopup}
        />
      </Popup>

      <Popup
        open={editPopup.isOpen}
        onClose={() => setEditPopup({ isOpen: false, record: null })}
        modal nested
      >
        <EmployeeFinancialEdit
          isOpen={editPopup.isOpen}
          setIsOpen={(val) => setEditPopup({ isOpen: val, record: null })}
          financialData={editPopup.record}
          onFinancialUpdated={handleUpdated}
        />
      </Popup>
    </div>
  );
};

export default EmployeeFinancial;