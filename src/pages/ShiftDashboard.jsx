import React, { useEffect, useState } from "react";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";
import httpClient from "../Api/axios";
import ShiftAdd from "../components/Shift/ShiftAdd";
import ShiftView from "../components/Shift/ShiftView";
import ShiftEdit from "../components/Shift/ShiftEdit";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const ShiftDashboard = () => {
  const [shifts, setShifts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [viewPopup, setViewPopup] = useState({ isOpen: false, shift: null });
  const [editPopup, setEditPopup] = useState({ isOpen: false, shift: null });

  useEffect(() => {
    fetchShifts();
  }, []);

  const fetchShifts = async () => {
    try {
      const response = await httpClient.get("/Shift/getAllShifts");
      setShifts(response.data);
    } catch (error) {
      console.error("Error fetching shifts:", error);
      alert("Failed to fetch shifts.");
    }
  };

  const refreshList = () => {
    fetchShifts();
    setIsAddOpen(false);
    setEditPopup({ isOpen: false, shift: null });
  };

  const deleteShift = async (shiftId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this shift?");
    if (!confirmDelete) return;

    try {
      const res = await httpClient.delete(`/Shift/deleteShift/${shiftId}`);
      alert("Shift deleted successfully!");
      fetchShifts();

      const remaining = shifts.length - 1;
      const shouldGoBackPage = remaining % recordsPerPage === 0 && currentPage > 1;
      if (shouldGoBackPage) {
        setCurrentPage(currentPage - 1);
      }
    } catch (error) {
      console.error("Error deleting shift:", error.response || error.message);
      alert("Failed to delete shift.");
    }
  };

  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const currentShifts = shifts.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(shifts.length / recordsPerPage);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(shifts);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Shifts");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "Shifts.xlsx");
  };

  return (
    <>
      <div className="p-8 font-['Segoe_UI',_Tahoma,_Geneva,_Verdana,_sans-serif] bg-gray-50 min-h-screen">
        {/* Header */}
        <div className="flex items-center justify-between mb-5 gap-2.5">
          <button
            onClick={() => window.history.back()}
            className="bg-[#f97316] hover:bg-[#007bff] text-white px-4 py-2 rounded shadow font-medium transition-colors duration-300"
          >
            &larr; Back
          </button>

          <h1 className="flex-grow text-center m-0 text-2xl font-semibold text-gray-800">
            Shift Management
          </h1>

          <button
            onClick={() => setIsAddOpen(true)}
            className="bg-[#f97316] hover:bg-[#007bff] text-white px-4 py-2 rounded shadow font-medium transition-colors duration-300 flex-shrink-0"
          >
            Add Shift
          </button>
        </div>

        {/* Table */}
        <table className="w-full border-collapse mb-8 bg-white shadow-md">
          <thead>
            <tr>
              <th className="p-4 bg-[#007bff] text-white text-left">Shift ID</th>
              <th className="p-4 bg-[#007bff] text-white text-left">Shift Name</th>
              <th className="p-4 bg-[#007bff] text-white text-left">Description</th>
              <th className="p-4 bg-[#007bff] text-white text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentShifts.length > 0 ? (
              currentShifts.map((shift) => (
                <tr key={shift.shiftId} className="border-b border-gray-200">
                  <td className="p-4">{shift.shiftId}</td>
                  <td className="p-4">{shift.shiftName}</td>
                  <td className="p-4">{shift.shiftDesc || "N/A"}</td>
                  <td className="p-4 flex gap-2">
                    <button
                      className="bg-[#17a2b8] hover:bg-[#138496] text-white px-4 py-2 rounded font-bold transition-colors duration-300"
                      onClick={() => setViewPopup({ isOpen: true, shift })}
                    >
                      View
                    </button>
                    <button
                      className="bg-[#ffc107] hover:bg-[#e0a800] text-black px-4 py-2 rounded font-bold transition-colors duration-300"
                      onClick={() => setEditPopup({ isOpen: true, shift })}
                    >
                      Edit
                    </button>
                    <button
                      className="bg-[#dc3545] hover:bg-[#c82333] text-white px-4 py-2 rounded font-bold transition-colors duration-300"
                      onClick={() => deleteShift(shift.shiftId)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="p-5 text-center italic text-gray-500">
                  No shifts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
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

        {/* Download Excel */}
        <div className="mt-6 flex justify-center">
          <button
            className="bg-[#f97316] hover:bg-[#007bff] text-white px-6 py-2 rounded shadow font-medium transition-colors duration-300"
            onClick={downloadExcel}
          >
            Download Excel
          </button>
        </div>
      </div>

     {/* Add Popup */}
<Popup
  open={isAddOpen}
  onClose={() => setIsAddOpen(false)}
  modal
  nested
  contentStyle={{ background: "none", border: "none" }}
>
  {(close) => (
    <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Add Shift</h2>
      <ShiftAdd onShiftAdded={refreshList} close={close} />
    </div>
  )}
</Popup>

{/* View Popup - No background/frame, only shift details */}
<Popup
  open={viewPopup.isOpen}
  onClose={() => setViewPopup({ isOpen: false, shift: null })}
  modal
  nested
  overlayStyle={{ 
    background: "rgba(0, 0, 0, 0.4)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  }}
  contentStyle={{
    background: "transparent",
    boxShadow: "none",
    border: "none",
    padding: 0,
    width: "auto",
    margin: 0
  }}
  closeOnDocumentClick
>
  <ShiftView shift={viewPopup.shift} close={() => setViewPopup({ isOpen: false, shift: null })} />
</Popup>

{/* Edit Popup */}
<Popup
  open={editPopup.isOpen}
  onClose={() => setEditPopup({ isOpen: false, shift: null })}
  modal
  nested
  contentStyle={{ background: "none", border: "none" }}
>
  {(close) => (
    <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Edit Shift</h2>
      <ShiftEdit
        shiftData={editPopup.shift}
        onShiftUpdated={refreshList}
        close={close}
      />
    </div>
  )}
</Popup>

    </>
  );
};

export default ShiftDashboard;
