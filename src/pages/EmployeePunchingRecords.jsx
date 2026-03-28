import React, { useState, useEffect } from 'react';
import { httpClient } from '../Api/axios';
import * as XLSX from 'xlsx';

const EmployeePunchingRecords = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [selectedMonthYear, setSelectedMonthYear] = useState('');
  const [records, setRecords] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editFormData, setEditFormData] = useState({
    adjustmentHoursHours: '00',
    adjustmentHoursMinutes: '00',
    adjustmentRemarks: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await httpClient.get('/Employee/getAllEmployees');
        setEmployees(response.data || []);
      } catch (err) {
        console.error('Error fetching employees:', err);
        setError('Failed to load employees.');
      } finally {
        setLoadingEmployees(false);
      }
    };
    fetchEmployees();
  }, []);

  const generateLast12Months = () => {
    const months = [];
    const today = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const formatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      months.push(formatted);
    }
    return months;
  };

  const handleFetchRecords = async (e) => {
    e.preventDefault();
    if (!selectedEmployeeId || !selectedMonthYear) return;

    setLoadingRecords(true);
    setRecords([]);
    setError(null);
    setSuccess(null);

    try {
      const response = await httpClient.get(
        `/Punching/getPunchingRecordsByEmployeeIdAndMonth/${selectedEmployeeId}?month=${selectedMonthYear}`
      );
      if (response.data && response.data.length > 0) {
        setRecords(response.data);
      } else {
        setError('No punching records found for this selection.');
      }
    } catch (err) {
      console.error('Error fetching records:', err);
      setError('Failed to fetch punching records.');
    } finally {
      setLoadingRecords(false);
    }
  };

  const handleEditClick = (record) => {
    setEditingId(record.punchingRecordId);
    
    // Parse existing adjustmentHours if available
    let hours = '00';
    let minutes = '00';
    if (record.adjustmentHours) {
      const [h, m] = record.adjustmentHours.split(':');
      hours = parseInt(h, 10) > 12 
        ? String(parseInt(h, 10) - 12).padStart(2, '0')
        : h.padStart(2, '0');
      minutes = m || '00';
    }

    setEditFormData({
      adjustmentHoursHours: hours,
      adjustmentHoursMinutes: minutes,
      adjustmentRemarks: record.adjustmentRemarks || ''
    });
    setShowModal(true);
    setError(null);
    setSuccess(null);
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    let validatedValue = value;
    
    // Validate inputs
    if (name === 'adjustmentHoursHours') {
      validatedValue = Math.min(12, Math.max(0, value === '' ? 0 : parseInt(value, 10))).toString().padStart(2, '0');
    } else if (name === 'adjustmentHoursMinutes') {
      validatedValue = Math.min(59, Math.max(0, value === '' ? 0 : parseInt(value, 10))).toString().padStart(2, '0');
    } else {
      validatedValue = value;
    }
    
    setEditFormData({
      ...editFormData,
      [name]: validatedValue
    });
  };

  const handleCancelClick = () => {
    setEditingId(null);
    setShowModal(false);
    setEditFormData({
      adjustmentHoursHours: '00',
      adjustmentHoursMinutes: '00',
      adjustmentRemarks: ''
    });
    setError(null);
    setSuccess(null);
  };

  const handleSaveClick = async () => {
    if (!editingId) return;

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      // Format hours to HH:mm (24-hour format)
      const hours24 = editFormData.adjustmentHoursHours === '12' 
        ? '12' 
        : String(parseInt(editFormData.adjustmentHoursHours, 10)).padStart(2, '0');
      const minutes = String(editFormData.adjustmentHoursMinutes).padStart(2, '0');
      
      const payload = {
        adjustmentHours: `${hours24}:${minutes}`,
        adjustmentRemarks: editFormData.adjustmentRemarks || null
      };

      console.log('Updating adjustment with data:', payload);

      // Make the PUT request to update the adjustment
      const response = await httpClient.put(
        `/Punching/updateAdjustment/${editingId}`,
        payload
      );

      console.log('Update response:', response.data);

      // Update the local state with the updated record
      setRecords(records.map(record => 
        record.punchingRecordId === editingId ? { ...record, ...response.data } : record
      ));

      // Close the modal and reset form
      setEditingId(null);
      setShowModal(false);
      setEditFormData({
        adjustmentHoursHours: '00',
        adjustmentHoursMinutes: '00',
        adjustmentRemarks: ''
      });

      setSuccess('Adjustment updated successfully!');

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess(null);
      }, 3000);

    } catch (err) {
      console.error('Error updating adjustment:', err);
      
      // Handle different types of errors
      if (err.response) {
        // Server responded with error status
        const errorMessage = err.response.data?.message || 
                           err.response.data?.error || 
                           `Server error: ${err.response.status}`;
        setError(`Failed to update adjustment: ${errorMessage}`);
      } else if (err.request) {
        // Request was made but no response received
        setError('Network error: Unable to connect to server');
      } else {
        // Something else happened
        setError(`Error: ${err.message}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadExcel = () => {
    const employee = employees.find(e => e.employeeId === parseInt(selectedEmployeeId));
    const employeeName = employee ? `${employee.employeeFirstName} ${employee.employeeLastName}` : 'Employee';

    const excelData = records.map(record => ({
      'Employee First Name': record.employee.employeeFirstName,
      'Employee Last Name': record.employee.employeeLastName,
      'Day': record.day,
      'Date': record.date,
      'Shift': record.shift.shiftName,
      'Planned In Time': record.planedInTime,
      'Punching In Time': record.punchingInTime,
      'Planned Out Time': record.planedOutTime,
      'Punching Out Time': record.punchingOutTime,
      'Total Time': record.totalTime,
      'Adjustment Hours': record.adjustmentHours,
      'Adjustment Remarks': record.adjustmentRemarks,
      'Net Total': record.netTotal
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Punching Records');
    XLSX.writeFile(workbook, `${employeeName.replace(/\s+/g, '_')}_PunchingRecords_${selectedMonthYear}.xlsx`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-8">Employee Wise Punching Records</h1>

      <form onSubmit={handleFetchRecords} className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Select Employee:</label>
          {loadingEmployees ? (
            <p>Loading employees...</p>
          ) : (
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded"
              required
            >
              <option value="">-- Select an Employee --</option>
              {employees.map(emp => (
                <option key={emp.employeeId} value={emp.employeeId}>
                  {emp.employeeFirstName} {emp.employeeLastName}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">Select Month-Year:</label>
          <select
            value={selectedMonthYear}
            onChange={(e) => setSelectedMonthYear(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded"
            required
          >
            <option value="">-- Select Month-Year --</option>
            {generateLast12Months().map(month => (
              <option key={month} value={month}>{month}</option>
            ))}
          </select>
        </div>

        <div className="flex justify-center">
          <button
            type="submit"
            disabled={loadingRecords}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loadingRecords ? 'Loading...' : 'Show Records'}
          </button>
        </div>
      </form>

      {error && (
        <div className="max-w-2xl mx-auto mt-6 p-4 bg-red-100 border-l-4 border-red-500 text-red-700">
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="max-w-2xl mx-auto mt-6 p-4 bg-green-100 border-l-4 border-green-500 text-green-700">
          <p>{success}</p>
        </div>
      )}

      {records.length > 0 && (
        <div className="mt-8 max-w-6xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">
            Records for Employee ID: {selectedEmployeeId} | Month: {selectedMonthYear}
          </h2>

          <div className="overflow-x-auto bg-white rounded shadow">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-semibold">First Name</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Last Name</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Day</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Date</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Shift</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Planned In</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Punch In</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Planned Out</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Punch Out</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Total Time</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Adjustment Hours</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Adjustment Remarks</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Net Total</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {records.map((record) => (
                  <tr key={record.punchingRecordId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">{record.employee.employeeFirstName}</td>
                    <td className="px-6 py-4 text-sm">{record.employee.employeeLastName}</td>
                    <td className="px-6 py-4 text-sm">{record.day}</td>
                    <td className="px-6 py-4 text-sm">{record.date}</td>
                    <td className="px-6 py-4 text-sm">{record.shift.shiftName}</td>
                    <td className="px-6 py-4 text-sm">{record.planedInTime}</td>
                    <td className="px-6 py-4 text-sm">{record.punchingInTime}</td>
                    <td className="px-6 py-4 text-sm">{record.planedOutTime}</td>
                    <td className="px-6 py-4 text-sm">{record.punchingOutTime}</td>
                    <td className="px-6 py-4 text-sm">{record.totalTime}</td>
                    <td className="px-6 py-4 text-sm">{record.adjustmentHours || '-'}</td>
                    <td className="px-6 py-4 text-sm">{record.adjustmentRemarks || '-'}</td>
                    <td className="px-6 py-4 text-sm">{record.netTotal || '-'}</td>
                    <td className="px-6 py-4 text-sm">
                      <button
                        onClick={() => handleEditClick(record)}
                        className="bg-[#ffc107] hover:bg-[#e0a800] text-black px-4 py-2 rounded"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-center mt-6">
            <button
              onClick={handleDownloadExcel}
              className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Download Excel
            </button>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Edit Adjustment Details</h3>
              <button
                onClick={handleCancelClick}
                className="text-gray-400 hover:text-gray-600"
                disabled={saving}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Adjustment Hours
                </label>
                <div className="flex space-x-2">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Hours (0-12)</label>
                    <input
                      type="number"
                      name="adjustmentHoursHours"
                      value={editFormData.adjustmentHoursHours}
                      onChange={handleEditFormChange}
                      min="0"
                      max="12"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={saving}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Minutes (0-59)</label>
                    <input
                      type="number"
                      name="adjustmentHoursMinutes"
                      value={editFormData.adjustmentHoursMinutes}
                      onChange={handleEditFormChange}
                      min="0"
                      max="59"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={saving}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Adjustment Remarks
                </label>
                <textarea
                  name="adjustmentRemarks"
                  value={editFormData.adjustmentRemarks}
                  onChange={handleEditFormChange}
                  rows={3}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter adjustment remarks..."
                  disabled={saving}
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={handleCancelClick}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveClick}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeePunchingRecords;