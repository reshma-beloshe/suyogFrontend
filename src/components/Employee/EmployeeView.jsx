import React from "react";
import "../../styles/EmployeeView.css"; // Import the CSS file

const EmployeeView = ({ viewPopup, setViewPopup }) => {
  // Ensure employee object exists before destructuring
  const { employee, isOpen } = viewPopup;

  // Render nothing if the modal is not open or employee data is missing
  if (!isOpen || !employee) {
    return null;
  }

  return (
    <div className="modal-overlay"> {/* This will be the dimmed background */}
      <div className="modal-content-view p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4 employee-view-title">Employee Details</h2>
        <div className="employee-details-grid">
          {/* Basic Information */}
          <div className="detail-section">
            <h3 className="section-title">Personal Information</h3>
            <ul className="detail-list">
              <li><strong>ID:</strong> {employee?.employeeId || "N/A"}</li>
              <li><strong>First Name:</strong> {employee?.employeeFirstName || "N/A"}</li>
              <li><strong>Last Name:</strong> {employee?.employeeLastName || "N/A"}</li>
              <li><strong>Gender:</strong> {employee?.gender || "N/A"}</li>
              <li><strong>Birth Date:</strong> {employee?.birthDate ? new Date(employee.birthDate).toLocaleDateString() : "N/A"}</li>
              <li><strong>Mobile No:</strong> {employee?.mobileNo || "N/A"}</li>
              <li><strong>Email ID:</strong> {employee?.emailId || "N/A"}</li>
            </ul>
          </div>

          {/* Employment Information */}
          <div className="detail-section">
            <h3 className="section-title">Employment Details</h3>
            <ul className="detail-list">
              <li><strong>Date of Joining:</strong> {employee?.dateOfJoining ? new Date(employee.dateOfJoining).toLocaleDateString() : "N/A"}</li>
              <li><strong>Status:</strong> {employee?.status || "N/A"}</li>
              <li><strong>Department:</strong> {employee?.department?.departmentName || "N/A"}</li>
              <li><strong>Designation:</strong> {employee?.designation?.designationName || "N/A"}</li>
              <li><strong>Employee Category:</strong> {employee?.empCategory?.empCategoryName || "N/A"}</li>
              <li><strong>Area:</strong> {employee?.area?.areaName || "N/A"}</li>
            </ul>
          </div>

          {/* Financial Information */}
          <div className="detail-section">
            <h3 className="section-title">Financial Details</h3>
            <ul className="detail-list">
              <li><strong>Bank A/C No.:</strong> {employee?.bankAcNo || "N/A"}</li>
              <li><strong>Account Type:</strong> {employee?.acType || "N/A"}</li>
              <li><strong>Salary Mode:</strong> {employee?.salaryMode || "N/A"}</li>
              <li><strong>Bank Name:</strong> {employee?.bank?.bankName || "N/A"}</li>
              <li><strong>PAN Number:</strong> {employee?.panNo || "N/A"}</li>
               <li><strong>Advance Amount:</strong> {employee?.advanceAmount || "N/A"}</li>
            </ul>
          </div>

          {/* Address Information */}
          <div className="detail-section">
            <h3 className="section-title">Address Information</h3>
            <ul className="detail-list">
              <li><strong>Local Address:</strong> {employee?.lAddress || "N/A"}</li>
              <li><strong>Local Pin:</strong> {employee?.lPin || "N/A"}</li>
              <li><strong>Permanent Address:</strong> {employee?.pAddress || "N/A"}</li>
              <li><strong>Permanent Pin:</strong> {employee?.pPin || "N/A"}</li>
            </ul>
          </div>

          {/* Allowances */}
          <div className="detail-section">
            <h3 className="section-title">Allowances</h3>
            <ul className="detail-list">
              {employee?.allowances && employee.allowances.length > 0 ? (
                employee.allowances.map((allowance) => (
                  <li key={allowance.allowanceId}>{allowance.allowanceName}</li>
                ))
              ) : (
                <li>No allowances assigned</li>
              )}
            </ul>
          </div>

          {/* Deductions */}
          <div className="detail-section">
            <h3 className="section-title">Deductions</h3>
            <ul className="detail-list">
              {employee?.deductions && employee.deductions.length > 0 ? (
                employee.deductions.map((deduction) => (
                  <li key={deduction.deductionId}>{deduction.deductionName}</li>
                ))
              ) : (
                <li>No deductions assigned</li>
              )}
            </ul>
          </div>
        </div>

        <button className="close-button" onClick={() => setViewPopup({ isOpen: false, employee: null })}>
          Close
        </button>
      </div>
    </div>
  );
};

export default EmployeeView;