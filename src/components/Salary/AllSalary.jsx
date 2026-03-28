/* global XLSX, saveAs */
import React, { useState } from 'react';
import '../../styles/AllSalaries.css';
import httpClient from '../../Api/axios';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';


const AllSalaries = () => {
    const [allFinancialRecords, setAllFinancialRecords] = useState([]);
    const [selectedMonthYear, setSelectedMonthYear] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Function to generate the last 12 months for the dropdown
    const generateLast12Months = () => {
        const months = [];
        const today = new Date();
        for (let i = 0; i < 12; i++) {
            const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
            // Format as YYYY-MM (e.g., 2023-01)
            const formatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            months.push(formatted);
        }
        return months;
    };

    // Handler for when the month/year selection changes
    const handleMonthYearChange = (e) => {
        const value = e.target.value;
        setSelectedMonthYear(value);
        setAllFinancialRecords([]); // Clear previous records when month changes
        setError(null); // Clear any previous errors
        console.log('Selected Month-Year:', value); // Debugging: check if state updates
    };

    // Handler to fetch all financial details from the backend
   const handleFetchAllDetails = async (e) => {
    e.preventDefault();

    if (!selectedMonthYear) {
        setError('Please select a Month and Year.');
        return;
    }

    setLoading(true);
    setError(null);
    setAllFinancialRecords([]);

    try {
        const [year, month] = selectedMonthYear.split('-');
        
        // Using httpClient with proper error handling
        const response = await httpClient.get(
            `EmployeeFinancial/getAllFinancialDetailsWithPunchingByMonthAndYear`,
            {
                params: {
                    month: parseInt(month),
                    year: year
                }
            }
        );

        // No need to check response status - axios handles this
        const responseData = response.data;

        if (!responseData) {
            throw new Error('No data received from server');
        }

        if (!Array.isArray(responseData)) {
            throw new Error('Received invalid data format from server');
        }

        const processedData = responseData.map(item => {
            const financial = item.financialRecords?.[0] || {};
            const fullName = `${item.employeeFirstName || ''} ${item.employeeLastName || ''}`.trim();

            return {
                employeeId: item.employeeId,
                fullName: fullName,
                financialRecord: financial,
                workingDetails: {
                    workingDays: item.workingDays,
                    presentDays: item.presentDays,
                    otdays: item.otdays,
                    totalDaysInMonth: new Date(year, month, 0).getDate()
                },
            };
        });

        setAllFinancialRecords(processedData);
        
        if (processedData.length === 0) {
            setError("No financial records found for the selected month.");
        }

    } catch (err) {
        console.error('API Error:', err);
        
        // Handle different types of errors
        let errorMessage = 'Failed to fetch data';
        
        if (err.response) {
            // Server responded with error status (4xx, 5xx)
            errorMessage = err.response.data?.message || 
                         `Server error: ${err.response.status}`;
        } else if (err.request) {
            // Request was made but no response received
            errorMessage = 'No response from server. Check your connection.';
        } else {
            // Something else happened
            errorMessage = err.message || 'Unknown error occurred';
        }
        
        setError(errorMessage);
    } finally {
        setLoading(false);
    }
};
    // Handler to download data as an Excel file
    const handleDownloadExcel = () => {
    if (allFinancialRecords.length === 0) {
        setError("No data available to download.");
        return;
    }

    try {
        const ws_data = [];

        // Add company name and salary month title
        ws_data.push(["SUYOG NURSING HOME PRIVATE LIMITED"]);
        ws_data.push([`SALARY FOR THE MONTH OF ${selectedMonthYear.replace('-', ' ').toUpperCase()}`]);
        ws_data.push([]); // Empty row for spacing

        // Define headers
        const headers = [
            'NAME', 'DAYS', 'PRESNT DAY', 'OTDAY', 'OTGross',
            'BASIC', 'DA', 'Basic + DA', 'Diff Previous Month', 'HRA ALLOW',
            'OTHER ALLOS', 'WAGES', 'PF DEDUCTION', 'OVERTIME', 'GROSS',
            'P.T.', 'ADV', 'LABOUR', 'DEDUCT', 'NET SALARY'
        ];
        ws_data.push(headers);

        // Populate data rows
        allFinancialRecords.forEach(data => {
            const financial = data.financialRecord;
            const working = data.workingDetails;
            ws_data.push([
                data.fullName,
                working.totalDaysInMonth || 'N/A',
                working.presentDays?.toFixed(2) || 'N/A',
                working.otdays?.toFixed(2) || 'N/A',
                financial.empOTGross?.toFixed(2) || 'N/A',
                financial.empBasic?.toFixed(2) || 'N/A',
                financial.empDA?.toFixed(2) || 'N/A',
                financial.basicDAWithDiffDA?.toFixed(2) || 'N/A',
                financial.empDiffDAPreviousMonth?.toFixed(2) || 'N/A',
                financial.empHRAAllowance?.toFixed(2) || 'N/A',
                financial.empOtherAllowance?.toFixed(2) || 'N/A',
                financial.empPFWages?.toFixed(2) || 'N/A',
                financial.empProvidedFund?.toFixed(2) || 'N/A',
                financial.overTime?.toFixed(2) || 'N/A',
                financial.gross?.toFixed(2) || 'N/A',
                financial.empProfessionalTax?.toFixed(2) || 'N/A',
                financial.advanceAmount?.toFixed(2) || 'N/A',
                financial.labour?.toFixed(2) || 'N/A',
                financial.totalDeduction?.toFixed(2) || 'N/A',
                financial.netSalary?.toFixed(2) || 'N/A'
            ]);
        });

        // Create worksheet
        const ws = XLSX.utils.aoa_to_sheet(ws_data);

        // Set column widths
        const colWidths = [
            { wch: 25 }, { wch: 10 }, { wch: 15 }, { wch: 8 }, { wch: 10 },
            { wch: 12 }, { wch: 8 }, { wch: 15 }, { wch: 15 }, { wch: 15 },
            { wch: 15 }, { wch: 10 }, { wch: 15 }, { wch: 15 }, { wch: 12 },
            { wch: 8 }, { wch: 8 }, { wch: 10 }, { wch: 12 }, { wch: 12 }
        ];
        ws['!cols'] = colWidths;

        // Create workbook and save
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Salaries");
        
        // Generate Excel file
        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
        
        // Download file
        saveAs(data, `All_Salaries_${selectedMonthYear}.xlsx`);

    } catch (err) {
        console.error('Error generating Excel file:', err);
        setError("Failed to generate Excel file. Please try again.");
    }
};
    return (
        <div className="flex flex-col items-center p-4 min-h-screen bg-gray-100 font-sans">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">All Employee Financial Records by Month</h1>

            {/* Form for selecting month/year and fetching data */}
            <form onSubmit={handleFetchAllDetails} className="bg-white p-6 rounded-lg shadow-md w-full max-w-md mb-8">
                <div className="mb-4">
                    <label htmlFor="month-year-select" className="block text-gray-700 text-sm font-bold mb-2">Select Month-Year:</label>
                    <select
                        id="month-year-select"
                        value={selectedMonthYear}
                        onChange={handleMonthYearChange}
                        disabled={loading}
                        required
                        className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 ease-in-out"
                    >
                        <option value="">-- Select Month-Year --</option>
                        {generateLast12Months().map((month) => (
                            <option key={month} value={month}>
                                {month}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={loading || !selectedMonthYear}
                >
                    {loading ? 'Fetching...' : 'Show All Financial Records'}
                </button>
            </form>

            {/* Display error messages */}
            {error && <p className="text-red-500 text-center mb-4">{error}</p>}

            {/* Display financial records table if data is available and no error */}
            {allFinancialRecords.length > 0 && !error && (
                <div className="w-full max-w-7xl bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-2xl font-semibold text-gray-700 mb-4 text-center">
                        All Employee Records for Month: <span className="text-blue-600">{selectedMonthYear}</span>
                    </h2>

                    <div className="overflow-x-auto relative shadow-md rounded-lg">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                {/* Header Row 1 (merged headers) */}
                                <tr>
                                    <th rowSpan="2" className="py-3 px-6 whitespace-nowrap sticky left-0 bg-gray-50 z-10 border-r border-gray-200">NAME</th>
                                    <th colSpan="2" className="py-3 px-6 text-center border-l border-r border-gray-200">TOTAL</th>
                                    <th colSpan="2" className="py-3 px-6 text-center border-r border-gray-200">OT</th>
                                    <th colSpan="6" className="py-3 px-6 text-center border-r border-gray-200">BASIC + ALLOWANCE</th>
                                    <th colSpan="2" className="py-3 px-6 text-center border-r border-gray-200">Provisional Fund</th>
                                    <th rowSpan="2" className="py-3 px-6 text-center border-r border-gray-200">OVERTIME</th> {/* This is OT Gross from backend */}
                                    <th rowSpan="2" className="py-3 px-6 text-center border-r border-gray-200">GROSS</th>
                                    <th rowSpan="2" className="py-3 px-6 text-center border-r border-gray-200">P.T.</th>
                                    <th rowSpan="2" className="py-3 px-6 text-center border-r border-gray-200">ADV</th>
                                    <th rowSpan="2" className="py-3 px-6 text-center border-r border-gray-200">LABOUR</th>
                                    <th colSpan="2" className="py-3 px-6 text-center border-l border-gray-200">TOTAL</th>
                                </tr>
                                {/* Header Row 2 (specific headers) */}
                                <tr>
                                    <th className="py-3 px-6 text-center border-r border-gray-200">DAYS</th>
                                    <th className="py-3 px-6 text-center border-r border-gray-200">PRESENT DAY</th>
                                    <th className="py-3 px-6 text-center border-r border-gray-200">OTDAY</th> {/* Changed from DAY */}
                                    <th className="py-3 px-6 text-center border-r border-gray-200">OTGross</th> {/* Changed from OT HOURS */}
                                    <th className="py-3 px-6 text-center border-r border-gray-200">BASIC</th>
                                    <th className="py-3 px-6 text-center border-r border-gray-200">DA</th>
                                    <th className="py-3 px-6 text-center border-r border-gray-200">Basic + DA</th>
                                    <th className="py-3 px-6 text-center border-r border-gray-200">Diff Previous Month</th>
                                    <th className="py-3 px-6 text-center border-r border-gray-200">HRA ALLOW</th>
                                    <th className="py-3 px-6 text-center border-r border-gray-200">OTHER ALLOW</th>
                                    <th className="py-3 px-6 text-center border-r border-gray-200">WAGES</th> {/* This is empPFWages from backend */}
                                    <th className="py-3 px-6 text-center border-r border-gray-200">PF</th> {/* This is empProvidedFund from backend */}
                                    <th className="py-3 px-6 text-center border-r border-gray-200">DEDUCT</th> {/* This is totalDeduction from backend */}
                                    <th className="py-3 px-6 text-center">NET SALARY</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* Map through financial records to display data */}
                                {allFinancialRecords.map((data) => (
                                    <tr key={data.employeeId} className="bg-white border-b hover:bg-gray-50">
                                        <td className="py-4 px-6 font-medium text-gray-900 whitespace-nowrap sticky left-0 bg-white border-r border-gray-200">{data.fullName}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">{data.workingDetails.totalDaysInMonth || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">{data.workingDetails.presentDays?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">{data.workingDetails.otdays?.toFixed(2) || 'N/A'}</td> {/* OTDAY */}
                                        <td className="py-4 px-6 text-center border-r border-gray-200">{data.financialRecord.empOTGross?.toFixed(2) || 'N/A'}</td> {/* OTGross */}
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.empBasic?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.empDA?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.basicDAWithDiffDA?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.empDiffDAPreviousMonth?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.empHRAAllowance?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.empOtherAllowance?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.empPFWages?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.empProvidedFund?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.overTime?.toFixed(2) || 'N/A'}</td> {/* Overtime */}
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.gross?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.empProfessionalTax?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.advanceAmount?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.labour?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center border-r border-gray-200">₹{data.financialRecord.totalDeduction?.toFixed(2) || 'N/A'}</td>
                                        <td className="py-4 px-6 text-center">₹{data.financialRecord.netSalary?.toFixed(2) || 'N/A'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Download Excel button */}
                    <button
                        onClick={handleDownloadExcel}
                        className="mt-6 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-75 transition duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={loading || allFinancialRecords.length === 0}
                    >
                        Download Excel
                    </button>
                </div>
            )}

            {/* Conditional messages for user guidance */}
            {!loading && !selectedMonthYear && !error && (
                <p className="text-gray-600 text-center mt-4">Select a month and year, then click "Show All Financial Records" to view details.</p>
            )}
            {!loading && selectedMonthYear && !error && allFinancialRecords.length === 0 && (
                <p className="text-gray-600 text-center mt-4">No records found for the selected month.</p>
            )}
        </div>
    );
};

export default AllSalaries;
