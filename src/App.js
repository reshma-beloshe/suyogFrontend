import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Employee from "./pages/Employee";
import PunchingDashboard from './pages/PunchingDashboard';
import ShiftDashboard from './pages/ShiftDashboard';
import EmployeeFinancial from './pages/EmployeeFinancial';
import Mawshi from './pages/Mawshi';
import AdvanceAmount from './pages/AdvanceAmount';
import ReceptionMaster from './pages/ReceptionMaster';
import Sister from './pages/Sister';
import PunchingRecords from "./pages/PunchingRecords";
import AdvanceDashboard from "./pages/AdvanceDashboard";
import EmployeePunchingRecords from "./pages/EmployeePunchingRecords";
import Upload_Excel from "./pages/Upload_Excel";
import ReceptionList from "./pages/ReceptionList";
import WeeklyPlan from "./pages/ReceptionWeeklyPlan";
import MonthlyPlan from "./pages/ReceptionMonthlyPlan";
import SingleSalaryPage from './components/Salary/SingleSalary';
import AllSalariesPage from './components/Salary/AllSalary';
import Sidebar from './pages/Sidebar';

// Import the new punching-related pages
import AddPunching from './components/Punching/AddPunching';
import EditPunching from './components/Punching/EditPunching';
import ViewPunching from './components/Punching/ViewPunching';


function App() {
  return (
     <Router>
      <Routes>

        {/* 🧠 All sidebar-wrapped routes go here */}
        <Route path="/" element={<Sidebar />}>
          <Route index element={<Dashboard />} />
          <Route path="employee" element={<Employee />} />
          <Route path="PunchingDashboard" element={<PunchingDashboard />} />
          <Route path="ShiftDashboard" element={<ShiftDashboard />} />
          <Route path="EmployeeFinancial" element={<EmployeeFinancial />} />
          <Route path="Mawshi" element={<Mawshi />} />
          <Route path="AdvanceAmount" element={<AdvanceAmount />} />
          <Route path="AdvanceDashboard" element={<AdvanceDashboard />} />
          <Route path="ReceptionMaster" element={<ReceptionMaster />} />
          <Route path="Sister" element={<Sister />} />
          <Route path="/punching-records" Component={PunchingRecords}></Route>
          <Route path="/employee-punching-records" Component={EmployeePunchingRecords}></Route>
          <Route path="/dailyPlan" Component={ReceptionList}></Route>
          <Route path="/weeklyPlan" Component={WeeklyPlan}></Route>
          <Route path="/monthlyPlan" Component={MonthlyPlan}></Route>
          <Route path="/upload_excel" Component={Upload_Excel}></Route>
          <Route path="SingleSalary" element={<SingleSalaryPage />} />
          <Route path="AllSalary" element={<AllSalariesPage />} />
          <Route path="add" element={<AddPunching />} />
          <Route path="edit/:id" element={<EditPunching />} />
          <Route path="view/:id" element={<ViewPunching />} />
        </Route>

      </Routes>
    </Router>
  );
}

export default App;
