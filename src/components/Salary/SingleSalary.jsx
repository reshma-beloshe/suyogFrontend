import React, { useState, useEffect } from 'react';
import httpClient from '../../Api/axios';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const SingleSalary = () => {
    const [employees, setEmployees] = useState([]);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
    const [selectedMonthYear, setSelectedMonthYear] = useState('');
    const [employeeFinancialRecords, setEmployeeFinancialRecords] = useState([]);
    const [workingDetails, setWorkingDetails] = useState(null);
    const [loadingEmployees, setLoadingEmployees] = useState(true);
    const [loadingDetails, setLoadingDetails] = useState(false);
    const [errorFetchingEmployees, setErrorFetchingEmployees] = useState(null);
    const [errorFetchingDetails, setErrorFetchingDetails] = useState(null);

    
    useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await httpClient.get("/Employee/getAllEmployees");  
        setEmployees(res.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        setErrorFetchingEmployees('Failed to load employees. Please try again.');
      } finally {
        setLoadingEmployees(false);
      }
    };

    fetchData();
  }, []);


    const handleEmployeeChange = (e) => {
        setSelectedEmployeeId(e.target.value);
        setEmployeeFinancialRecords([]);
        setWorkingDetails(null);
        setErrorFetchingDetails(null);
    };

    const handleMonthYearChange = (e) => {
        setSelectedMonthYear(e.target.value);
        setEmployeeFinancialRecords([]);
        setWorkingDetails(null);
        setErrorFetchingDetails(null);
    };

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

    const handleFetchDetails = async (e) => {
        e.preventDefault();

        if (!selectedEmployeeId || !selectedMonthYear) {
            console.warn('Please select both Employee and Month-Year.');
            return;
        }

        setLoadingDetails(true);
        setErrorFetchingDetails(null);
        setEmployeeFinancialRecords([]);
        setWorkingDetails(null);

        try {
            const [year, month] = selectedMonthYear.split('-');
            const response = await httpClient.get(
                `/EmployeeFinancial/getAllFinancialDetailsWithPunchingByEmployeeId?employeeId=${selectedEmployeeId}&month=${parseInt(month)}&year=${year}`
            );

            if (response.data) {
                setEmployeeFinancialRecords(response.data.financialRecords || []);

                const totalDays = new Date(year, parseInt(month), 0).getDate();

                setWorkingDetails({
                    workingDays: response.data.workingDays,
                    workingHours: response.data.workingHours,
                    workingMinutes: response.data.workingMinutes,
                    totalDaysInMonth: totalDays,
                    presentDays: response.data.presentDays,
                    otdays: response.data.otdays,
                });

                if ((!response.data.financialRecords || response.data.financialRecords.length === 0) && 
                    !response.data.workingDays && 
                    !response.data.presentDays && 
                    !response.data.otdays) {
                    setErrorFetchingDetails("No financial records or working details found for the selected month.");
                }
            } else {
                setErrorFetchingDetails("No data received for the selected month.");
            }
        } catch (err) {
            console.error('Error fetching details:', err);
            if (err.response) {
                const status = err.response.status;
                const message = err.response.data?.message || 'Unexpected server error occurred.';
                setErrorFetchingDetails(`Error ${status}: ${message}`);
            } else {
                setErrorFetchingDetails('Network error. Check your connection or backend.');
            }
        } finally {
            setLoadingDetails(false);
        }
    };

    const formatDate = (dateString) => {
        let dateToFormat;
        if (dateString) {
            try {
                dateToFormat = new Date(dateString.includes('T') ? dateString.split('T')[0] : dateString);
                if (isNaN(dateToFormat.getTime())) {
                    dateToFormat = new Date();
                }
            } catch (e) {
                dateToFormat = new Date();
            }
        } else {
            dateToFormat = new Date();
        }
        return dateToFormat.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    const handleDownloadExcel = () => {
        const employeeName = employees.find(emp => emp.employeeId === parseInt(selectedEmployeeId))?.employeeFirstName + " " +
                                     employees.find(emp => emp.employeeId === parseInt(selectedEmployeeId))?.employeeLastName || 'Unknown Employee';

        const ws_data = [];

        ws_data.push([
            { v: "SUYOG NURSING HOME PRIVATE LIMITED", s: { font: { sz: 18, bold: true }, alignment: { horizontal: "center" } } }
        ]);
        ws_data.push([
            { v: `SALARY FOR THE MONTH OF ${selectedMonthYear.replace('-', ' ').toUpperCase()}`, s: { font: { sz: 14, bold: true }, alignment: { horizontal: "center" } } }
        ]);
        ws_data.push([]);

        const headers = [
            { v: 'NAME', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'Total Days In Month', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'Working Days', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'Present Days', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'OT Days', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'OT Gross', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'BASIC', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'DA', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'Diff DA Previous Month', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'HRA ALLOW', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'OTHER ALLOS', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'GROSS', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'P.T.', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'ADV', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'LABOUR', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'TOTAL DEDU', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } },
            { v: 'NET SALARY', s: { font: { bold: true }, fill: { fgColor: { rgb: "FFD0CECE" } } } }
        ];
        ws_data.push(headers);

        if (employeeFinancialRecords.length > 0) {
            employeeFinancialRecords.forEach(record => {
                const currentEmployee = employees.find(emp => emp.employeeId === parseInt(selectedEmployeeId));
                const fullName = currentEmployee ? `${currentEmployee.employeeFirstName} ${currentEmployee.employeeLastName}` : 'N/A';

                ws_data.push([
                    fullName,
                    workingDetails?.totalDaysInMonth || 'N/A',
                    workingDetails?.workingDays?.toFixed(2) || 'N/A',
                    workingDetails?.presentDays?.toFixed(2) || 'N/A',
                    workingDetails?.otdays?.toFixed(2) || 'N/A',
                    record.empOTGross?.toFixed(2) || 'N/A',
                    record.empBasic?.toFixed(2) || 'N/A',
                    record.empDA?.toFixed(2) || 'N/A',
                    record.empDiffDAPreviousMonth?.toFixed(2) || 'N/A',
                    record.empHRAAllowance?.toFixed(2) || 'N/A',
                    record.empOtherAllowance?.toFixed(2) || 'N/A',
                    record.gross?.toFixed(2) || 'N/A',
                    record.empProfessionalTax?.toFixed(2) || 'N/A',
                    record.advanceAmount?.toFixed(2) || 'N/A',
                    record.labour?.toFixed(2) || 'N/A',
                    record.totalDeduction?.toFixed(2) || 'N/A',
                    record.netSalary?.toFixed(2) || 'N/A'
                ]);
            });
        } else if (!workingDetails) {
            ws_data.push(["No financial records or working details found for the selected month."]);
        }

        const ws = XLSX.utils.aoa_to_sheet(ws_data);

        if (!ws['!merges']) ws['!merges'] = [];
        ws['!merges'].push(
            { s: { r: 0, c: 0 }, e: { r: 0, c: headers.length - 1 } },
            { s: { r: 1, c: 0 }, e: { r: 1, c: headers.length - 1 } }
        );

        const colWidths = [
            { wch: 25 }, { wch: 20 }, { wch: 15 }, { wch: 15 }, 
            { wch: 10 }, { wch: 15 }, { wch: 12 }, { wch: 8 }, 
            { wch: 25 }, { wch: 15 }, { wch: 15 }, { wch: 12 }, 
            { wch: 8 }, { wch: 8 }, { wch: 10 }, { wch: 15 }, 
            { wch: 15 }
        ];
        ws['!cols'] = colWidths;

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Employee Salary");

        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: 'application/octet-stream' });

        const filename = `${employeeName.replace(/\s+/g, '_')}_Salary_${selectedMonthYear}.xlsx`;
        saveAs(data, filename);
    };

    const showDownloadButton = (employeeFinancialRecords.length > 0 || workingDetails) && !errorFetchingDetails;

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-center mb-8">Employee Financial Records by Month</h1>

            <form onSubmit={handleFetchDetails} className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
                <div className="mb-4">
                    <label htmlFor="employee-select" className="block text-sm font-medium text-gray-700 mb-1">
                        Select Employee:
                    </label>
                    {loadingEmployees ? (
                        <p className="text-gray-600">Loading employees...</p>
                    ) : errorFetchingEmployees ? (
                        <p className="text-red-500">{errorFetchingEmployees}</p>
                    ) : (
                        <select
                            id="employee-select"
                            value={selectedEmployeeId}
                            onChange={handleEmployeeChange}
                            disabled={loadingDetails}
                            required
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="">-- Select an Employee --</option>
                            {employees?.map((emp) => (
                                <option key={emp.employeeId} value={emp.employeeId}>
                                    {emp.employeeFirstName} {emp.employeeLastName} 
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                <div className="mb-6">
                    <label htmlFor="month-year-select" className="block text-sm font-medium text-gray-700 mb-1">
                        Select Month-Year:
                    </label>
                    <select
                        id="month-year-select"
                        value={selectedMonthYear}
                        onChange={handleMonthYearChange}
                        disabled={loadingDetails}
                        required
                        className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="">-- Select Month-Year --</option>
                        {generateLast12Months().map((month) => (
                            <option key={month} value={month}>
                                {month}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex justify-center">
                    <button
                        type="submit"
                        className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                        disabled={loadingDetails || !selectedEmployeeId || !selectedMonthYear}
                    >
                        {loadingDetails ? 'Fetching...' : 'Show Financial Records'}
                    </button>
                </div>
            </form>

            {errorFetchingDetails && (
                <div className="max-w-2xl mx-auto mt-6 p-4 bg-red-100 border-l-4 border-red-500 text-red-700">
                    <p>{errorFetchingDetails}</p>
                </div>
            )}

            {(employeeFinancialRecords.length > 0 || workingDetails) && !errorFetchingDetails && (
                <div className="mt-8 max-w-4xl mx-auto">
                    <h2 className="text-2xl font-semibold mb-4">
                        Records for Employee ID: {selectedEmployeeId} | Month: {selectedMonthYear}
                    </h2>

                    {workingDetails && (
                        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                            <h3 className="text-xl font-medium mb-4">Working Details:</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div className="bg-gray-50 p-3 rounded">
                                    <p className="text-sm text-gray-500">Total Days in Month</p>
                                    <p className="font-medium">{workingDetails.totalDaysInMonth || 'N/A'}</p>
                                </div>
                                <div className="bg-gray-50 p-3 rounded">
                                    <p className="text-sm text-gray-500">Working Days</p>
                                    <p className="font-medium">{workingDetails.workingDays?.toFixed(2) || 'N/A'}</p>
                                </div>
                                <div className="bg-gray-50 p-3 rounded">
                                    <p className="text-sm text-gray-500">Present Days</p>
                                    <p className="font-medium">{workingDetails.presentDays?.toFixed(2) || 'N/A'}</p>
                                </div>
                                <div className="bg-gray-50 p-3 rounded">
                                    <p className="text-sm text-gray-500">OT Days</p>
                                    <p className="font-medium">{workingDetails.otdays?.toFixed(2) || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {employeeFinancialRecords.length > 0 ? (
                        employeeFinancialRecords.map((record) => (
                            <div key={record.empFinancialId} className="bg-white rounded-lg shadow-md p-6 mb-6">
                                <h3 className="text-xl font-medium mb-4">Record Date: {formatDate(record.date)}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">OT Gross</p>
                                        <p className="font-medium">₹{record.empOTGross?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">Basic Salary</p>
                                        <p className="font-medium">₹{record.empBasic?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">DA</p>
                                        <p className="font-medium">₹{record.empDA?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">Diff DA Prev Month</p>
                                        <p className="font-medium">₹{record.empDiffDAPreviousMonth?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">Basic + DA + DiffDA</p>
                                        <p className="font-medium">₹{record.basicDAWithDiffDA?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">HRA Allowance</p>
                                        <p className="font-medium">₹{record.empHRAAllowance?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">Other Allowance</p>
                                        <p className="font-medium">₹{record.empOtherAllowance?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">Over Time</p>
                                        <p className="font-medium">₹{record.overTime?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">GROSS</p>
                                        <p className="font-medium">₹{record.gross?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">PF Wages</p>
                                        <p className="font-medium">₹{record.empPFWages?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">Provided Fund</p>
                                        <p className="font-medium">₹{record.empProvidedFund?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">Professional Tax</p>
                                        <p className="font-medium">₹{record.empProfessionalTax?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">Labour</p>
                                        <p className="font-medium">₹{record.labour?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">Advance</p>
                                        <p className="font-medium">₹{record.advanceAmount?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">Total Deduction</p>
                                        <p className="font-medium">₹{record.totalDeduction?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded">
                                        <p className="text-sm text-gray-500">Net Salary</p>
                                        <p className="font-medium">₹{record.netSalary?.toFixed(2) || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="bg-white rounded-lg shadow-md p-6 text-center">
                            <p className="text-gray-600">No financial records found for the selected month.</p>
                        </div>
                    )}

                    {showDownloadButton && (
                        <div className="flex justify-center mt-6">
                            <button
                                onClick={handleDownloadExcel}
                                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50"
                                disabled={loadingDetails}
                            >
                                Download Excel
                            </button>
                        </div>
                    )}
                </div>
            )}
            
            {!loadingDetails && !selectedEmployeeId && !selectedMonthYear && !errorFetchingDetails && (
                <div className="max-w-2xl mx-auto mt-6 p-4 bg-blue-50 border-l-4 border-blue-500 text-blue-700">
                    <p>Select an employee and month/year, then click "Show Financial Records" to view details.</p>
                </div>
            )}
            
            {!loadingDetails && selectedEmployeeId && selectedMonthYear && !errorFetchingDetails && employeeFinancialRecords.length === 0 && !workingDetails && (
                <div className="max-w-2xl mx-auto mt-6 p-4 bg-yellow-50 border-l-4 border-yellow-500 text-yellow-700">
                    <p>No records found for the selected combination.</p>
                </div>
            )}
        </div>
    );
};

export default SingleSalary;