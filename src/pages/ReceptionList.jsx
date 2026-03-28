import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import httpClient from '../Api/axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ReceptionList() {
  const [selectedMonth, setSelectedMonth] = useState('August');
  const [selectedYear, setSelectedYear] = useState('2025');
  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedShifts, setSelectedShifts] = useState({});
  const [existingReceptions, setExistingReceptions] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [daysPerPage] = useState(10); // Show 10 days per page

  const currentMonthIndex = new Date(`${selectedMonth} 1, ${selectedYear}`).getMonth();
  const today = new Date();
  const daysInMonth = new Date(selectedYear, currentMonthIndex + 1, 0).getDate();
  const dates = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Calculate pagination
  const indexOfLastDay = currentPage * daysPerPage;
  const indexOfFirstDay = indexOfLastDay - daysPerPage;
  const currentDates = dates.slice(indexOfFirstDay, indexOfLastDay);
  const totalPages = Math.ceil(daysInMonth / daysPerPage);

  // Reset to first page when month/year changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    fetchShifts();
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (employees.length > 0 && shifts.length > 0) {
      fetchReceptions();
    }
  }, [selectedMonth, selectedYear, employees, shifts]);

  const fetchShifts = async () => {
    try {
      const res = await httpClient.get('/Shift/getAllShifts');
      setShifts(res.data);
    } catch (err) {
      console.error('Fetch shifts error:', err);
      toast.error('❌ Failed to fetch shifts.');
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await httpClient.get('/Employee/getAllEmployees');
      setEmployees(res.data);
    } catch (err) {
      console.error('Fetch employees error:', err);
      toast.error('❌ Failed to fetch employees.');
    }
  };

  const fetchReceptions = async () => {
    try {
      const res = await httpClient.get(`/Reception/getAllReceptions?month=${currentMonthIndex + 1}&year=${selectedYear}`);
      const map = {};
      setExistingReceptions(res.data);

      res.data.forEach(rec => {
        const employeeId = rec.employeeId || rec.employee?.employeeId;
        const shiftId = rec.shiftId || rec.shift?.shiftId;
        const day = new Date(rec.receptionDate).getDate();
        const key = `${employeeId}-${day}`;
        map[key] = shiftId?.toString();
      });

      setSelectedShifts(map);
    } catch (err) {
      console.error('Fetch receptions error:', err);
      toast.error('❌ Failed to fetch reception records.');
    }
  };

  const isPastDate = (day) => {
    const compareDate = new Date(selectedYear, currentMonthIndex, parseInt(day));
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return compareDate < todayDate;
  };

  const handleShiftChange = (employeeId, date, shiftId) => {
    const key = `${employeeId}-${date}`;
    setSelectedShifts(prev => ({
      ...prev,
      [key]: shiftId
    }));
  };

  const handleSave = async () => {
    const entries = Object.entries(selectedShifts);
    if (entries.length === 0) {
      toast.warning("⚠️ Please select at least one shift.");
      return;
    }

    let changesMade = false;
    const requests = [];

    try {
      for (const [key, shiftId] of entries) {
        const [employeeId, dayStr] = key.split('-');
        const day = parseInt(dayStr);

        if (isPastDate(day)) {
          console.log(`Skipping past date ${day}`);
          continue;
        }

        const receptionDate = `${selectedYear}-${(currentMonthIndex + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;

        const selectedShift = shifts.find(s => s.shiftId.toString() === shiftId);
        const existingRecord = existingReceptions.find(rec => {
          const recEmployeeId = rec.employeeId || rec.employee?.employeeId;
          const recDay = new Date(rec.receptionDate).getDate();
          return recEmployeeId == employeeId && recDay == day;
        });

        const payload = {
          employeeId: parseInt(employeeId),
          shiftId: parseInt(shiftId),
          month: currentMonthIndex + 1,
          year: parseInt(selectedYear),
          receptionDate,
          remarks: selectedShift ? selectedShift.shiftName : '',
          time: existingRecord?.time || null
        };

        if (!existingRecord || existingRecord.shiftId != shiftId) {
          requests.push(httpClient.post('/Reception/add', payload));
          changesMade = true;
        }
      }

      if (requests.length > 0) {
        await Promise.all(requests);
        toast.success(`✅ ${requests.length} records updated successfully.`);
        fetchReceptions();
      } else {
        toast.info('ℹ️ No changes needed - all selected shifts are already up to date.');
      }
    } catch (err) {
      console.error('Save records error:', err);
      toast.error('❌ Failed to save records.');
    }
  };

  const handleDownloadExcel = () => {
    const data = [
      ['Employee Name', ...dates.map(d => d.toString())],
      ...employees.map(emp => [
        `${emp.employeeFirstName} ${emp.employeeLastName}`,
        ...dates.map(date => {
          const key = `${emp.employeeId}-${date}`;
          const shiftId = selectedShifts[key];
          const shift = shifts.find(s => s.shiftId.toString() === shiftId);
          return shift ? shift.shiftName : '';
        })
      ])
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'ReceptionList');
    XLSX.writeFile(wb, `ReceptionList_${selectedMonth}_${selectedYear}.xlsx`);
    toast.success('⬇️ Excel downloaded successfully.');
  };

  // Pagination functions
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
  const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

  return (
    <div className="p-4">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Reception List</h1>
        <div className="flex space-x-4">
          <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="px-2 py-1 border rounded">
            {[
              'January', 'February', 'March', 'April', 'May', 'June',
              'July', 'August', 'September', 'October', 'November', 'December'
            ].map(month => (
              <option key={month} value={month}>{month}</option>
            ))}
          </select>
          <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="px-2 py-1 border rounded">
            {['2024', '2025', '2026'].map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Date Pagination Controls */}
      <div className="flex justify-between items-center mb-4">
        <button 
          onClick={prevPage} 
          disabled={currentPage === 1}
          className={`px-3 py-1 rounded ${currentPage === 1 ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
        >
          Previous
        </button>
        <span className="font-medium">
          Showing Days {indexOfFirstDay + 1}-{Math.min(indexOfLastDay, daysInMonth)} of {daysInMonth}
        </span>
        <button 
          onClick={nextPage} 
          disabled={currentPage === totalPages}
          className={`px-3 py-1 rounded ${currentPage === totalPages ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
        >
          Next
        </button>
      </div>

      {/* Table */}
      <div className="overflow-auto">
        <table className="min-w-full bg-white border text-xs">
          <thead>
            <tr>
              <th className="py-2 px-2 border-b text-left bg-gray-100">Employee Name</th>
              {currentDates.map(date => (
                <th key={date} className="py-2 px-1 border-b text-center bg-gray-100">{date}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp.employeeId}>
                <td className="py-2 px-2 border-b">
                  {emp.employeeFirstName} {emp.employeeLastName}
                </td>
                {currentDates.map(date => {
                  const key = `${emp.employeeId}-${date}`;
                  return (
                    <td key={date} className="py-1 px-1 border-b text-center min-w-[80px]">
                      <select
                        value={selectedShifts[key] || ''}
                        onChange={(e) => handleShiftChange(emp.employeeId, date, e.target.value)}
                        className="text-xs px-1 py-1 border rounded w-full"
                        disabled={isPastDate(date)}
                        title={isPastDate(date) ? 'Past date editing disabled' : ''}
                      >
                        <option value="">-</option>
                        {shifts.map(shift => (
                          <option key={shift.shiftId} value={shift.shiftId}>
                            {shift.shiftName}
                          </option>
                        ))}
                      </select>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Page Number Navigation */}
      <div className="flex justify-center mt-4 space-x-1">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
          <button
            key={number}
            onClick={() => paginate(number)}
            className={`px-3 py-1 rounded ${currentPage === number ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
          >
            {number}
          </button>
        ))}
      </div>

      {/* Buttons */}
      <div className="mt-6 flex justify-center space-x-4">
        <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Save Data</button>
        <button onClick={handleDownloadExcel} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">Download Excel</button>
      </div>
    </div>
  );
}