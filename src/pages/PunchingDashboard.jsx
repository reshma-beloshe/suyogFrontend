import React, { useEffect, useState } from 'react';
import httpClient from '../Api/axios';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Link, useNavigate } from 'react-router-dom';

const PunchingDashboard = () => {
  const [punchings, setPunchings] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;
  const navigate = useNavigate();

  useEffect(() => {
    fetchPunchings();
  }, []);

  const fetchPunchings = async () => {
    try {
      const response = await httpClient.get("/Punching/getAllPunchings");
      setPunchings(response.data);
    } catch (error) {
      console.error("Error fetching punchings", error);
    }
  };

  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(punchings);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Punchings");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "PunchingData.xlsx");
  };

  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const currentPunchings = punchings.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(punchings.length / recordsPerPage);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this punching record?");
    if (!confirmDelete) return;

    try {
      await httpClient.delete(`/Punching/deletePunching/${id}`);
      setPunchings((prev) => prev.filter((p) => p.punchingId !== id));
      const newTotalPages = Math.ceil((punchings.length - 1) / recordsPerPage);
      if (currentPage > newTotalPages && currentPage !== 1) {
        setCurrentPage(newTotalPages);
      }
    } catch (error) {
      console.error("Error deleting punching", error);
      alert("Failed to delete punching. Please try again.");
    }
  };

  return (
    <div className="p-8 font-['Segoe_UI'] bg-gray-50 min-h-screen">
      {/* Header with Back, Title, and Add Punching */}
      <div className="flex items-center justify-between mb-5 gap-2.5">
        <button
          onClick={() => navigate(-1)}
          className="bg-[#f97316] hover:bg-[#007bff] text-white px-4 py-2 rounded shadow font-medium transition-colors duration-300"
        >
          &larr; Back
        </button>

        <h2 className="flex-grow text-center text-2xl font-semibold text-gray-800">Punching Dashboard</h2>

        <Link
          to="/add"
          className="bg-[#f97316] hover:bg-[#007bff] text-white px-4 py-2 rounded shadow font-medium transition-colors duration-300 flex-shrink-0"
        >
          Add Punching
        </Link>
      </div>

      {/* Table */}
      <table className="w-full border-collapse mb-8 bg-white shadow-md">
        <thead>
          <tr className="bg-[#007bff] text-white">
            <th className="p-4 text-left bg-[#007bff] text-white">ID</th>
            <th className="p-4 text-left bg-[#007bff] text-white">Day</th>
            <th className="p-4 text-left bg-[#007bff] text-white">Date</th>
            <th className="p-4 text-left bg-[#007bff] text-white">In Time</th>
            <th className="p-4 text-left bg-[#007bff] text-white">Out Time</th>
            <th className="p-4 text-left bg-[#007bff] text-white">Shift</th>
            <th className="p-4 text-left bg-[#007bff] text-white">Employee</th>
            <th className="p-4 text-left bg-[#007bff] text-white">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentPunchings.map((punch) => (
            <tr key={punch.punchingId} className="border-b border-gray-200">
              <td className="p-4">{punch.punchingId}</td>
              <td className="p-4">{punch.punchingDay}</td>
              <td className="p-4">{punch.punchingDate}</td>
              <td className="p-4">{punch.inTime}</td>
              <td className="p-4">{punch.outTime}</td>
              <td className="p-4">{punch.shift?.shiftName || 'N/A'}</td>
              <td className="p-4">
                {punch.employee?.employeeFirstName} {punch.employee?.employeeLastName}
              </td>
              <td className="p-4 flex gap-2 flex-wrap">
                <Link
                  to={`/edit/${punch.punchingId}`}
                  className="bg-[#ffc107] hover:bg-[#e0a800] text-black px-4 py-2 rounded font-bold transition-colors duration-300"
                >
                  Edit
                </Link>
                <Link
                  to={`/view/${punch.punchingId}`}
                  className="bg-[#17a2b8] hover:bg-[#138496] text-white px-4 py-2 rounded font-bold transition-colors duration-300"
                >
                  View
                </Link>
                <button
                  className="bg-[#dc3545] hover:bg-[#c82333] text-white px-4 py-2 rounded font-bold transition-colors duration-300"
                  onClick={() => handleDelete(punch.punchingId)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {currentPunchings.length === 0 && (
            <tr>
              <td colSpan="8" className="p-5 text-center italic text-gray-500">
                No punching records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-2.5">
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
  );
};

export default PunchingDashboard;
