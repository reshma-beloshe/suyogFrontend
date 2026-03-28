import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import httpClient from '../Api/axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ReceptionWeeklyPlan() {
  const [selectedMonth, setSelectedMonth] = useState('August');
  const [selectedYear, setSelectedYear] = useState('2025');
  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedShifts, setSelectedShifts] = useState({});
  const [existingReceptions, setExistingReceptions] = useState([]);
  const [weeks, setWeeks] = useState([]);

  const currentMonthIndex = new Date(`${selectedMonth} 1, ${selectedYear}`).getMonth();
  const today = new Date();
  const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  useEffect(() => {
    fetchShifts();
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (employees.length > 0 && shifts.length > 0) {
      calculateWeeks();
      fetchReceptions();
    }
  }, [selectedMonth, selectedYear, employees, shifts]);

  const calculateWeeks = () => {
    const firstDay = new Date(selectedYear, currentMonthIndex, 1);
    const lastDay = new Date(selectedYear, currentMonthIndex + 1, 0);
    
    let currentWeek = [];
    const weeksArray = [];
    let currentDate = new Date(firstDay);

    while (currentDate <= lastDay) {
      currentWeek.push(new Date(currentDate));
      if (currentDate.getDay() === 6 || currentDate.getDate() === lastDay.getDate()) {
        weeksArray.push([...currentWeek]);
        currentWeek = [];
      }
      currentDate = new Date(currentDate.setDate(currentDate.getDate() + 1));
    }

    setWeeks(weeksArray);
  };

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

const handleShiftChange = (employeeId, weekIndex, shiftId) => {
  const week = weeks[weekIndex];
  const newSelectedShifts = { ...selectedShifts };

  week.forEach(day => {
    if (day >= todayDate) {
      const date = day.getDate();
      const key = `${employeeId}-${date}`;
      newSelectedShifts[key] = shiftId;
    }
  });

  setSelectedShifts(newSelectedShifts);
};

const handleSave = async () => {
  const entries = Object.entries(selectedShifts);
  if (entries.length === 0) {
    toast.warning("⚠️ Please select at least one shift.");
    return;
  }

  const requests = [];

  try {
    for (const [key, shiftId] of entries) {
      const [employeeId, dayStr] = key.split('-');
      const day = parseInt(dayStr);
      const date = new Date(selectedYear, currentMonthIndex, day);

      if (date < todayDate) continue; // ⛔ skip past dates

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
        remarks: selectedShift?.shiftName || '',
        time: existingRecord?.time || null,
      };

      if (!existingRecord || existingRecord.shiftId != shiftId) {
        requests.push(httpClient.post('/Reception/add', payload));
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
      ['Employee Name', ...weeks.map((_, i) => `Week ${i + 1}`)],
      ...employees.map(emp => [
        `${emp.employeeFirstName} ${emp.employeeLastName}`,
        ...weeks.map((week, weekIndex) => {
          const firstDay = week[0].getDate();
          const key = `${emp.employeeId}-${firstDay}`;
          const shiftId = selectedShifts[key];
          const shift = shifts.find(s => s.shiftId.toString() === shiftId);
          return shift ? shift.shiftName : '';
        })
      ])
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'ReceptionWeeklyPlan');
    XLSX.writeFile(wb, `ReceptionWeeklyPlan_${selectedMonth}_${selectedYear}.xlsx`);
    toast.success('⬇️ Excel downloaded successfully.');
  };

  const formatWeekRange = (week) => {
    const firstDay = week[0].getDate();
    const lastDay = week[week.length - 1].getDate();
    return `${firstDay}-${lastDay} ${selectedMonth}`;
  };

  const isWeekInPast = (week) => {
    return week[week.length - 1] < todayDate;
  };

  const isDayInPast = (day) => {
    return day < todayDate;
  };

  return (
    <div className="p-4">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Weekly Reception Plan</h1>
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

      <div className="overflow-auto">
        <table className="min-w-full bg-white border text-xs">
          <thead>
            <tr>
              <th className="py-2 px-2 border-b text-left bg-gray-100">Employee Name</th>
              {weeks.map((week, weekIndex) => (
                <th key={weekIndex} className="py-2 px-1 border-b text-center bg-gray-100">
                  Week {weekIndex + 1}<br />({formatWeekRange(week)})
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp.employeeId}>
                <td className="py-2 px-2 border-b">
                  {emp.employeeFirstName} {emp.employeeLastName}
                </td>
                {weeks.map((week, weekIndex) => {
                  const isPast = isWeekInPast(week);
                  const firstDay = week[0].getDate();
                  const key = `${emp.employeeId}-${firstDay}`;
                  const shiftId = selectedShifts[key];
                  
                  return (
                    <td key={weekIndex} className="py-1 px-1 border-b text-center min-w-[80px]">
                      <select
                        value={shiftId || ''}
                        onChange={(e) => handleShiftChange(emp.employeeId, weekIndex, e.target.value)}
                        className="text-xs px-1 py-1 border rounded w-full"
                        disabled={isPast}
                        title={isPast ? 'Past week editing disabled' : ''}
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

      <div className="mt-6 flex justify-center space-x-4">
        <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Save Data</button>
        <button onClick={handleDownloadExcel} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">Download Excel</button>
      </div>
    </div>
  );
}