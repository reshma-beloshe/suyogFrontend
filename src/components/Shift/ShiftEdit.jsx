import React, { useState, useEffect } from 'react';
// import axios from 'axios';
import "../../styles/ShiftForm.css";
import httpClient from '../../Api/axios';

const ShiftEdit = ({ shiftData, onShiftUpdated, close }) => {
  const [shift, setShift] = useState({
    shiftName: '',
    shiftDesc: ''
  });

  useEffect(() => {
    if (shiftData) {
      setShift({
        shiftName: shiftData.shiftName || '',
        shiftDesc: shiftData.shiftDesc || ''
      });
    }
  }, [shiftData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setShift((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await httpClient.put(`/Shift/updateShift/${shiftData.shiftId}`, shift);
      alert("Shift updated successfully!");
      onShiftUpdated();
      close();
    } catch (error) {
      console.error("Error updating shift:", error);
      alert("Failed to update shift.");
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>Edit Shift</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="input-container">
            <label htmlFor="shiftName">Shift Name</label>
            <input
              type="text"
              id="shiftName"
              name="shiftName"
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
              value={shift.shiftDesc}
              onChange={handleChange}
              rows={4}
              placeholder="Optional"
            />
          </div>

          <div className="button-group" style={{ gridColumn: 'span 2' }}>
            <button type="submit" className="btn-success">Update</button>
            <button type="button" className="btn-cancel" onClick={close}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ShiftEdit;
