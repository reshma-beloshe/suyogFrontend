import React, { useState } from "react";
// import axios from "axios";

import "../../styles/ShiftForm.css";
import httpClient from "../../Api/axios";

const ShiftAdd = ({ onShiftAdded, close }) => {
  const [shift, setShift] = useState({
    shiftName: "",
    shiftDesc: "",
  });

  const handleChange = (e) => {
    setShift({ ...shift, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await httpClient.post("/Shift/addShift", shift);
      alert("Shift added successfully!");
      onShiftAdded(); // Refresh list in dashboard
      close(); // Close the modal
    } catch (error) {
      console.error("Error adding shift", error);
      alert("Failed to add shift.");
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>Add Shift</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="input-container">
            <label htmlFor="shiftName">Shift Name</label>
            <input
              type="text"
              id="shiftName"
              name="shiftName"
              placeholder="Enter shift name"
              value={shift.shiftName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-container">
            <label htmlFor="shiftDesc">Description</label>
            <textarea
              id="shiftDesc"
              name="shiftDesc"
              placeholder="Enter description (optional)"
              value={shift.shiftDesc}
              onChange={handleChange}
            />
          </div>

          <div className="button-group" style={{ gridColumn: 'span 2' }}>
            <button type="submit" className="btn-success">Submit</button>
            <button type="button" className="btn-cancel" onClick={close}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ShiftAdd;
