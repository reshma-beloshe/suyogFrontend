import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import hospitalImg from "../assets/images/hospital3.jpg";

const filterOptions = ["Daily", "Weekly", "Monthly", "Quarterly"];
const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042"];

const revenueData = [
  { name: "Jan", revenue: 8000, expenses: 4500 },
  { name: "Feb", revenue: 9500, expenses: 6000 },
  { name: "Mar", revenue: 7000, expenses: 4000 },
  { name: "Apr", revenue: 10000, expenses: 6500 },
];

const departmentData = [
  { name: "Cardiology", value: 4000 },
  { name: "Neurology", value: 3000 },
  { name: "Orthopedics", value: 2000 },
  { name: "Pediatrics", value: 2780 },
];

const Dashboard = () => {
  const [filter, setFilter] = useState("Monthly");
  const [showFilter, setShowFilter] = useState(false);
  const [showSalaryDropdown, setShowSalaryDropdown] = useState(false);
  const [showPunchingDropdown, setShowPunchingDropdown] = useState(false);
  const [showReceptionDropdown, setShowReceptionDropdown] = useState(false);
  const [showAdvanceDropdown, setShowAdvanceDropdown] = useState(false); // ✅ New state

  return (
    <div
      className="min-h-screen bg-cover bg-center flex items-center justify-center py-10"
      style={{ backgroundImage: `url(${hospitalImg})` }}
    >
      <div className="bg-white/20 rounded-xl p-20 shadow-lg w-full max-w-6xl">
        {/* Dropdown Filters */}
        <div className="flex justify-start gap-4 flex-wrap mb-6">

          {/* Filter Dropdown */}
          <div className="relative inline-block text-left">
            <button
              onClick={() => setShowFilter(!showFilter)}
              className="flex items-center bg-white border border-gray-300 px-4 py-2 rounded shadow-sm hover:bg-gray-50"
            >
              {filter} <ChevronDown className="w-4 h-4 ml-2" />
            </button>
            {showFilter && (
              <ul className="absolute z-10 mt-2 w-40 bg-white border border-gray-300 rounded shadow-md">
                {filterOptions.map((option) => (
                  <li
                    key={option}
                    onClick={() => {
                      setFilter(option);
                      setShowFilter(false);
                    }}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  >
                    {option}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Salary Dropdown */}
          <div className="relative inline-block text-left">
            <button
              onClick={() => setShowSalaryDropdown(!showSalaryDropdown)}
              className="flex items-center bg-white border border-gray-300 px-4 py-2 rounded shadow-sm hover:bg-gray-50"
            >
              Salary <ChevronDown className="w-4 h-4 ml-2" />
            </button>
            {showSalaryDropdown && (
              <ul className="absolute z-10 mt-2 w-48 bg-white border border-gray-300 rounded shadow-md">
                <li className="px-4 py-2 hover:bg-gray-100">
                  <Link to="/SingleSalary">Single Salary</Link>
                </li>
                <li className="px-4 py-2 hover:bg-gray-100">
                  <Link to="/AllSalary">All Salaries</Link>
                </li>
              </ul>
            )}
          </div>

          {/* Punching Records Dropdown */}
          <div className="relative inline-block text-left">
            <button
              onClick={() => setShowPunchingDropdown(!showPunchingDropdown)}
              className="flex items-center bg-white border border-gray-300 px-4 py-2 rounded shadow-sm hover:bg-gray-50"
            >
              Punching Records <ChevronDown className="w-4 h-4 ml-2" />
            </button>
            {showPunchingDropdown && (
              <ul className="absolute z-10 mt-2 w-48 bg-white border border-gray-300 rounded shadow-md">
                <li className="px-4 py-2 hover:bg-gray-100">
                  <Link to="/punching-records">View Punching Records</Link>
                </li>
                <li className="px-4 py-2 hover:bg-gray-100">
                  <Link to="/employee-punching-records">Employee Wise Punching Records</Link>
                </li>
                <li className="px-4 py-2 hover:bg-gray-100">
                  <Link to="/upload_excel">Upload Excel</Link>
                </li>
              </ul>
            )}
          </div>

          {/* Reception Dropdown */}
          <div className="relative inline-block text-left">
            <button
              onClick={() => setShowReceptionDropdown(!showReceptionDropdown)}
              className="flex items-center bg-white border border-gray-300 px-4 py-2 rounded shadow-sm hover:bg-gray-50"
            >
              Reception Plan <ChevronDown className="w-4 h-4 ml-2" />
            </button>
            {showReceptionDropdown && (
              <ul className="absolute z-10 mt-2 w-48 bg-white border border-gray-300 rounded shadow-md">
                <li className="px-4 py-2 hover:bg-gray-100">
                  <Link to="/dailyPlan">Daily Plan</Link>
                </li>
                <li className="px-4 py-2 hover:bg-gray-100">
                  <Link to="/weeklyPlan">Weekly Plan</Link>
                </li>
                <li className="px-4 py-2 hover:bg-gray-100">
                  <Link to="/monthlyPlan">Monthly Plan</Link>
                </li>
              </ul>
            )}
          </div>

          {/* ✅ Advance Amount Dropdown */}
          <div className="relative inline-block text-left">
            <button
              onClick={() => setShowAdvanceDropdown(!showAdvanceDropdown)}
              className="flex items-center bg-white border border-gray-300 px-4 py-2 rounded shadow-sm hover:bg-gray-50"
            >
              Advance Amount <ChevronDown className="w-4 h-4 ml-2" />
            </button>
            {showAdvanceDropdown && (
              <ul className="absolute z-10 mt-2 w-60 bg-white border border-gray-300 rounded shadow-md">
                <li className="px-4 py-2 hover:bg-gray-100">
                  <Link to="/AdvanceDashboard">Manage Advance Amount</Link>
                </li>
              </ul>
            )}
          </div>

        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Revenue vs Expenses */}
          <div className="bg-white rounded shadow p-4">
            <h2 className="text-lg font-semibold mb-4 text-gray-700">
              Revenue vs Expenses
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" />
                  <Bar dataKey="expenses" fill="#f97316" name="Expenses" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Revenue by Department */}
          <div className="bg-white rounded shadow p-4">
            <h2 className="text-lg font-semibold mb-4 text-gray-700">
              Revenue by Department
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    dataKey="value"
                  >
                    {departmentData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;