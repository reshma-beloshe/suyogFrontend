import React from "react";
import "../../styles/ShiftView.css";

const ShiftView = ({ shift, close }) => {
  return (
    <div className="view-container">
      <div className="card">
        <h2 className="card-title">Shift Details</h2>

        {shift ? (
          <div className="details-grid">
            <div className="label">Shift ID:</div>
            <div className="value">{shift.shiftId}</div>

            <div className="label">Shift Name:</div>
            <div className="value">{shift.shiftName}</div>

            <div className="label">Description:</div>
            <div className="value">{shift.shiftDesc || "N/A"}</div>

            {/* Add more fields if needed */}
          </div>
        ) : (
          <p className="loading">Loading...</p>
        )}

        <button className="btn-back" onClick={close}>Close</button>
      </div>
    </div>
  );
};

export default ShiftView;
