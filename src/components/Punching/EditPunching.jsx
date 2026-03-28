import React, { useState, useEffect } from 'react';
import httpClient from '../../Api/axios';

import { useNavigate, useParams } from 'react-router-dom';
import "../../styles/PunchingForm.css";

const EditPunching = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // punching ID from URL

  const [punch, setPunch] = useState({
    punchingDay: '',
    punchingDate: '',
    inTime: '',
    outTime: '',
    shiftId: '',
    employeeId: '',
  });

  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    fetchShifts();
    fetchEmployees();
    fetchPunchingDetails();
  }, []);

  const fetchShifts = async () => {
    try {
      const response = await httpClient.get('/Shift/getAllShifts');
      setShifts(response.data);
    } catch (error) {
      console.error("Error fetching shifts", error);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await httpClient.get('/Employee/getAllEmployees');
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees", error);
    }
  };

  const fetchPunchingDetails = async () => {
    try {
      const response = await httpClient.get(`/Punching/getPunching/${id}`);
      const data = response.data;

      setPunch({
        punchingDay: data.punchingDay || '',
        punchingDate: data.punchingDate || '',
        inTime: data.inTime || '',
        outTime: data.outTime || '',
        shiftId: data.shift?.shiftId || '',
        employeeId: data.employee?.employeeId || '',
      });
    } catch (error) {
      console.error("Error fetching punching details", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPunch((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Build payload with nested objects as expected by backend
    const payload = {
      punchingDay: punch.punchingDay,
      punchingDate: punch.punchingDate,
      inTime: punch.inTime,
      outTime: punch.outTime,
      shift: { shiftId: Number(punch.shiftId) },
      employee: { employeeId: Number(punch.employeeId) },
    };

    try {
      await httpClient.put(`/Punching/updatePunching/${id}`, payload);
      navigate('/PunchingDashboard');
    } catch (error) {
      console.error('Error updating punching', error);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>Edit Punching</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="input-container">
            <label htmlFor="punchingDay">Day</label>
            <input
              id="punchingDay"
              name="punchingDay"
              placeholder="Day"
              value={punch.punchingDay}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-container">
            <label htmlFor="punchingDate">Date</label>
            <input
              id="punchingDate"
              name="punchingDate"
              type="date"
              value={punch.punchingDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-container">
            <label htmlFor="inTime">In Time</label>
            <input
              id="inTime"
              name="inTime"
              type="time"
              value={punch.inTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-container">
            <label htmlFor="outTime">Out Time</label>
            <input
              id="outTime"
              name="outTime"
              type="time"
              value={punch.outTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-container">
            <label htmlFor="shiftId">Shift</label>
            <select
              id="shiftId"
              name="shiftId"
              value={punch.shiftId ? String(punch.shiftId) : ''}
              onChange={handleChange}
              required
            >
              <option value="">Select Shift</option>
              {shifts.map((shift) => (
                <option key={shift.shiftId} value={String(shift.shiftId)}>
                  {shift.shiftName}
                </option>
              ))}
            </select>
          </div>

          <div className="input-container">
            <label htmlFor="employeeId">Employee</label>
            <select
              id="employeeId"
              name="employeeId"
              value={punch.employeeId ? String(punch.employeeId) : ''}
              onChange={handleChange}
              required
            >
              <option value="">Select Employee</option>
              {employees.map((emp) => (
                <option key={emp.employeeId} value={String(emp.employeeId)}>
                  {emp.employeeFirstName} {emp.employeeLastName}
                </option>
              ))}
            </select>
          </div>

          <div className="button-group" style={{ gridColumn: 'span 2' }}>
            <button type="submit" className="btn-success">Update</button>
            <button type="button" className="btn-cancel" onClick={() => navigate(-1)}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPunching;
