import React, { useEffect, useState } from "react";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";
import httpClient from '../Api/axios';
import EmployeeAdd from "../components/Employee/EmployeeAdd";
import EmployeeView from "../components/Employee/EmployeeView";
import EmployeeEdit from "../components/Employee/EmployeeEdit";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";


const Employee = () => {
  const [employees, setEmployees] = useState([]);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;

  // Modal control states
  const [isAddPopupOpen, setIsAddPopupOpen] = useState(false);
  const [viewPopup, setViewPopup] = useState({ isOpen: false, employee: null });
  const [editPopup, setEditPopup] = useState({ isOpen: false, employee: null });

  // Fetch employees
  const fetchEmployees = async () => {
    try {
      const response = await httpClient.get(`/Employee/getAllEmployees`);
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
      alert("Failed to fetch employees. Please try again later.");
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Pagination logic
  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const currentEmployees = employees.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(employees.length / recordsPerPage);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };
 const downloadExcel = () => {
  const worksheet = XLSX.utils.json_to_sheet(employees); // ✅ correct data source
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Employees");
  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const data = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(data, "Employee.xlsx");
};


  // Refresh list after add
  const handleEmployeeAdded = () => {
    fetchEmployees();
    setIsAddPopupOpen(false);
  };

  // Refresh list after update
  const handleEmployeeUpdated = () => {
    fetchEmployees();
    setEditPopup({ isOpen: false, employee: null });
  };

  // Delete employee
  const deleteEmployee = async (employeeId) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      try {
        await httpClient.delete(`/Employee/deleteEmployee/${employeeId}`);
        alert("Employee deleted successfully!");
        fetchEmployees();

        // Adjust page if current page has no records after deletion
        if ((employees.length - 1) % recordsPerPage === 0 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      } catch (error) {
        console.error("Error deleting employee:", error.response?.data || error);
        alert("Failed to delete employee. Please try again.");
      }
    }
  };

  return (
    <>
      <div className="p-8 font-['Segoe_UI',_Tahoma,_Geneva,_Verdana,_sans-serif] bg-gray-50 min-h-screen">
        {/* Header with Back, Title, and Add Employee */}
        <div className="flex items-center justify-between mb-5 gap-2.5">
          <button
            onClick={() => window.history.back()}
            className="bg-[#f97316] hover:bg-[#007bff] text-white px-4 py-2 rounded shadow font-medium transition-colors duration-300"
          >
            &larr; Back
          </button>

          <h1 className="flex-grow text-center m-0 text-2xl font-semibold text-gray-800">Employee Management</h1>
          <button 
            className="bg-[#f97316] hover:bg-[#007bff] text-white px-4 py-2 rounded shadow font-medium transition-colors duration-300 flex-shrink-0"
            onClick={() => setIsAddPopupOpen(true)}
          >
            Add Employee
          </button>
        </div>

        <table className="w-full border-collapse mb-8 bg-white shadow-md">
          <thead>
            <tr>
              <th className="p-4 text-left bg-[#007bff] text-white">Employee ID</th>
              <th className="p-4 text-left bg-[#007bff] text-white">Name</th>
              <th className="p-4 text-left bg-[#007bff] text-white">Department</th>
              <th className="p-4 text-left bg-[#007bff] text-white">Designation</th>
              <th className="p-4 text-left bg-[#007bff] text-white">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentEmployees.length > 0 ? (
              currentEmployees.map((employee) => (
                <tr key={employee.employeeId} className="border-b border-gray-200">
                  <td className="p-4">{employee.employeeId}</td>
                  <td className="p-4">
                    {employee.employeeFirstName} {employee.employeeLastName}
                  </td>
                  <td className="p-4">{employee.department?.departmentName || "N/A"}</td>
                  <td className="p-4">{employee.designation?.designationName || "N/A"}</td>
                  <td className="p-4 flex gap-2">
                    <button
                      className="bg-[#17a2b8] hover:bg-[#138496] text-white px-4 py-2 rounded font-bold transition-colors duration-300"
                      onClick={() => setViewPopup({ isOpen: true, employee })}
                    >
                      View
                    </button>
                    <button
                      className="bg-[#ffc107] hover:bg-[#e0a800] text-black px-4 py-2 rounded font-bold transition-colors duration-300"
                      onClick={() => setEditPopup({ isOpen: true, employee })}
                    >
                      Edit
                    </button>
                    <button
                      className="bg-[#dc3545] hover:bg-[#c82333] text-white px-4 py-2 rounded font-bold transition-colors duration-300"
                      onClick={() => deleteEmployee(employee.employeeId)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="p-5 text-center italic text-gray-500">
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination Controls */}
        <div className="mt-4 flex items-center justify-center gap-2.5">
          <button
            className="bg-[#007bff] hover:bg-[#0056b3] text-white px-4 py-2 rounded font-medium transition-colors duration-300 disabled:bg-gray-300 disabled:cursor-not-allowed"
            onClick={handlePrev}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span className="font-semibold text-gray-800">
            Page {currentPage} of {totalPages || 1}
          </span>
          <button
            className="bg-[#007bff] hover:bg-[#0056b3] text-white px-4 py-2 rounded font-medium transition-colors duration-300 disabled:bg-gray-300 disabled:cursor-not-allowed"
            onClick={handleNext}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Next
          </button>
        </div>
         {/* Download Excel - bottom center */}
          <div className="mt-6 flex justify-center">
            <button
              className="bg-[#f97316] hover:bg-[#007bff] text-white px-6 py-2 rounded shadow font-medium transition-colors duration-300"
              onClick={downloadExcel}
            >
              Download Excel
            </button>
          </div>
      </div>
      
    

      {/* Popups */}
      <Popup
        open={isAddPopupOpen}
        onClose={() => setIsAddPopupOpen(false)}
        modal
        nested
      >
        {(close) => (
          <EmployeeAdd
            isOpen={isAddPopupOpen}
            setIsOpen={setIsAddPopupOpen}
            onEmployeeAdded={handleEmployeeAdded}
          />
        )}
      </Popup>

      <Popup
        open={viewPopup.isOpen}
        onClose={() => setViewPopup({ isOpen: false, employee: null })}
        modal
        nested
      >
        {(close) => (
          <EmployeeView viewPopup={viewPopup} setViewPopup={setViewPopup} />
        )}
      </Popup>

      <Popup
        open={editPopup.isOpen}
        onClose={() => setEditPopup({ isOpen: false, employee: null })}
        modal
        nested
      >
        {(close) => (
          <EmployeeEdit
            isOpen={editPopup.isOpen}
            setIsOpen={(val) => setEditPopup({ isOpen: val, employee: null })}
            employeeData={editPopup.employee}
            onEmployeeUpdated={handleEmployeeUpdated}
          />
        )}
      </Popup>
       
    </>
  );
};

export default Employee;