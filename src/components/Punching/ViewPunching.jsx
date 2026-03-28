import React, { useEffect, useState } from 'react';
// import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import "../../styles/PunchingView.css";
import httpClient from '../../Api/axios';

const ViewPunching = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [punch, setPunch] = useState(null);

  useEffect(() => {
    httpClient.get(`/Punching/getPunching/${id}`)
      .then(response => setPunch(response.data))
      .catch(error => console.error('Error fetching punching details', error));
  }, [id]);

  return (
    <div className="view-container">
      <div className="card">
        <h2 className="card-title">Punching Details</h2>
        {punch ? (
          <div className="details-grid">
            <div className="label">ID:</div>
            <div className="value">{punch.punchingId}</div>

            <div className="label">Day:</div>
            <div className="value">{punch.punchingDay}</div>

            <div className="label">Date:</div>
            <div className="value">{punch.punchingDate}</div>

            <div className="label">In Time:</div>
            <div className="value">{punch.inTime}</div>

            <div className="label">Out Time:</div>
            <div className="value">{punch.outTime}</div>

            <div className="label">Shift:</div>
            <div className="value">{punch.shift?.shiftName || 'N/A'}</div>

            <div className="label">Employee:</div>
            <div className="value">
              {punch.employee
                ? `${punch.employee.employeeFirstName} ${punch.employee.employeeLastName}`
                : 'N/A'}
            </div>
          </div>
        ) : (
          <p className="loading">Loading...</p>
        )}

        <button className="btn-back" onClick={() => navigate(-1)}>Back</button>
      </div>
    </div>
  );
};

export default ViewPunching;
