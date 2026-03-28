import React, { useState, useEffect } from 'react';
import { httpClient } from '../Api/axios';
import * as XLSX from 'xlsx';

function PunchingRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  

  useEffect(() => {
    const fetchPunchingRecords = async () => {
      try {
        const response = await httpClient.get('/PunchingRecords/getAllPunchingRecords');
        setRecords(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchPunchingRecords();
  }, []);

  const downloadExcel = () => {
    // Prepare the data for Excel
    const excelData = records.map(record => ({
      'Employee Name': `${record.employeeFirstName} ${record.employeeLastName}`,
      'Day': record.day,
      'Date': record.date,
      'Shift': record.shiftName,
      'Planned In Time': record.planedInTime,
      'Punching In Time': record.punchingInTime,
      'Planned Out Time': record.planedOutTime,
      'Punching Out Time': record.punchingOutTime,
      'Total Time': record.totalTime,
      'Adjustment Hours': record.adjustmentHours,
      'Adjustment Remarks': record.adjustmentRemarks,
      'Net Time': record.netTime

    }));

    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Punching Records");

    // Generate the Excel file and trigger download
    XLSX.writeFile(workbook, "PunchingRecords.xlsx", {
      compression: true
    });
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  if (error) {
    return <div className="flex justify-center items-center h-64 text-red-500">Error: {error}</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Punching Records</h1>
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left font-medium bg-blue-500 text-white uppercase tracking-wider">Employee Name</th>
              <th className="px-6 py-3 text-left font-medium bg-blue-500 text-white uppercase tracking-wider">Day</th>
              <th className="px-6 py-3 text-left font-medium bg-blue-500 text-white uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left font-medium bg-blue-500 text-white uppercase tracking-wider">Shift</th>
              <th className="px-6 py-3 text-left font-medium bg-blue-500 text-white uppercase tracking-wider">Planned In Time</th>
              <th className="px-6 py-3 text-left font-medium bg-blue-500 text-white uppercase tracking-wider">Punching In Time</th>
              <th className="px-6 py-3 text-left font-medium bg-blue-500 text-white uppercase tracking-wider">Planned Out Time</th>
              <th className="px-6 py-3 text-left font-medium bg-blue-500 text-white uppercase tracking-wider">Punching Out Time</th>
              <th className="px-6 py-3 text-left font-medium bg-blue-500 text-white uppercase tracking-wider">Total Time</th>
              <th className="px-6 py-3 text-left font-medium bg-blue-500 text-white uppercase tracking-wider">Adjustment Hours</th>
              <th className="px-6 py-3 text-left font-medium bg-blue-500 text-white uppercase tracking-wider">Adjustment Remark</th>

              <th className="px-6 py-3 text-left font-medium bg-blue-500 text-white uppercase tracking-wider">Net Total</th>

            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {records.map((record) => (
              <tr key={record.punchingRecordId} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {record.employeeFirstName} {record.employeeLastName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.day}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.date}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.shiftName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.planedInTime}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.punchingInTime}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.planedOutTime}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.punchingOutTime}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.totalTime}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.adjustmentHours}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.adjustmentRemarks}</td>
<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.netTotal}</td>

              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex justify-center">
          <button
            className="bg-orange-500 hover:bg-blue-500 text-white px-6 py-2 my-2 rounded shadow font-medium transition-colors duration-300"
            onClick={downloadExcel}
          >
            Download Excel
          </button>
        </div>
      </div>
    </div>
  );
}

export default PunchingRecords;