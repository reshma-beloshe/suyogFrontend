import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import "../../styles/PunchingForm.css";
import httpClient from '../../Api/axios';

const AddPunching = () => {
  const navigate = useNavigate();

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

  const handleChange = (e) => {
    setPunch({ ...punch, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prepare payload with nested shift and employee objects
    const payload = {
      punchingDay: punch.punchingDay,
      punchingDate: punch.punchingDate,
      inTime: punch.inTime,
      outTime: punch.outTime,
      shift: {
        shiftId: Number(punch.shiftId),  // convert to number if necessary
      },
      employee: {
        employeeId: Number(punch.employeeId),
      }
    };

    try {
      await httpClient.post('/Punching/addPunching', payload);
      navigate('/PunchingDashboard');
    } catch (error) {
      console.error('Error saving punching', error);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>Add Punching</h2>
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
              value={punch.shiftId}
              onChange={handleChange}
              required
            >
              <option value="">Select Shift</option>
              {shifts.map((shift) => (
                <option key={shift.shiftId} value={shift.shiftId}>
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
              value={punch.employeeId}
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

          <div className="button-group" style={{ gridColumn: 'span 2' }}>
            <button type="submit" className="btn-success">Submit</button>
            <button type="button" className="btn-cancel" onClick={() => navigate(-1)}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPunching;
