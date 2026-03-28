import React, { useState, useMemo } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import PeopleIcon from '@mui/icons-material/People';
import ScheduleIcon from '@mui/icons-material/Schedule';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import { MonetizationOn } from '@mui/icons-material';
import { Dashboard } from '@mui/icons-material';
import AdminNavbar from './AdminNavbar';
import { CleaningServices } from '@mui/icons-material';
import { HealthAndSafety } from '@mui/icons-material';
import ContactPhoneIcon from '@mui/icons-material/ContactPhone';

const Sidebar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true);

  // Enhanced color palette with blended #3b82f6 (blue) and #f97316 (orange)
  const colors = {
    sidebarBg: 'bg-[#f0eefd]',
    textPrimary: 'text-gray-100',
    textSecondary: 'text-gray-500',
    activeBg: 'bg-[#e3e1fa]',
    activeText: 'text-[#3b82f6]',
    activeBorder: 'border-[#3b82f6]',
    hoverBg: 'bg-[#3b82f6]', // Enhanced hover with opacity
    hoverText: 'hover:text-[#f97316]', // Orange text on hover
    iconBase: 'text-gray-500',
    iconActive: 'text-[#f97316]',
    iconHover: 'hover:text-[#f97316]', // Orange icon on hover
    headerText: 'text-gray-700',
    toggleButton: 'bg-[#f5e9e0] hover:bg-[#f0d9c9] text-gray-600 hover:text-[#f97316]'
  };

  const toggleSidebar = () => setIsOpen((prev) => !prev);

  const menuItems = useMemo(() => [
    {
      path: '/',
      name: 'Dashboard',
      icon: <Dashboard  style={{ fontSize: 22 }} />,
    },
    {
      path: '/employee',
      name: 'Employee Management',
      icon: <PeopleIcon style={{ fontSize: 22 }} />, // Slightly larger icon
    },
    {
      path: '/AdvanceAmount',
      name: 'Advance Management',
      icon: <AttachMoneyIcon style={{ fontSize: 22 }} />, // Slightly larger icon
    },
    {
      path: '/ShiftDashboard',
      name: 'Shift Management',
      icon: <ScheduleIcon style={{ fontSize: 22 }} />,
    },
    {
      path: '/PunchingDashboard',
      name: 'Punching Management',
      icon: <FingerprintIcon style={{ fontSize: 22 }} />,
    },
    {
      path: '/EmployeeFinancial',
      name: 'Employee Financial Management',
      icon: <MonetizationOn style={{ fontSize: 22 }} />,
    },
     {
      path: '/ReceptionMaster',
      name: 'Reception Master',
      icon: <ContactPhoneIcon style={{ fontSize: 22 }} />, // Slightly larger icon
    },
    {
      path: '/Mawshi',
      name: 'Mawshi Management',
      icon: <CleaningServices style={{ fontSize: 22 }} />,
    },
    {
      path: '/Sister',
      name: 'Sister Management',
      icon: <HealthAndSafety  style={{ fontSize: 22 }} />,
    },
    
  ], []);

  return (
    <div className="flex min-h-screen bg-[#f9f8fe] ">
      {/* Sidebar */}
      <aside
        className={`${colors.sidebarBg} shadow-lg m-4 rounded-xl p-4 transition-all duration-300 flex flex-col ${
          isOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between mb-8 p-2">
          {isOpen && (
            <h2 className={`text-2xl font-bold ${colors.headerText}`}> {/* Larger font */}
              Suyog HMS
            </h2>
          )}
          <button
            onClick={toggleSidebar}
            className={`p-2 rounded-md ${colors.toggleButton} transition-colors duration-200`}
            aria-label="Toggle sidebar"
          >
            <MenuIcon style={{ fontSize: 24 }} /> {/* Larger icon */}
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-grow ">
          <ul className="space-y-5"> {/* Increased spacing */}
            {menuItems.map(({ path, name, icon }) => {
              const isActive = location.pathname === path;
              return (
                <li key={path}>
                  <Link
                    to={path}
                    className={`flex items-center p-3 rounded-lg transition-all duration-200 ${
                      isActive
                        ? `${colors.activeBg} ${colors.activeText} font-semibold border-l-4 ${colors.activeBorder}`
                        : `${colors.textPrimary} ${colors.hoverBg} ${colors.hoverText}`
                    }`}
                  >
                    <span className={`flex items-center transition-colors ${
                      isActive ? colors.iconActive : colors.iconBase
                    } ${colors.iconHover} ${!isOpen ? 'mx-auto' : ''}`}>
                      {icon}
                    </span>
                    {isOpen && (
                      <span className="ml-3 text-base"> {/* Larger font size */}
                        {name}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Collapsed State Helper */}
        {!isOpen && (
          <div className="mt-auto text-center text-sm text-gray-500 pt-4"> {/* Slightly larger text */}
            Expand
          </div>
        )}
      </aside>

      {/* Main Content */}
      <div className="flex-grow flex flex-col">
        <AdminNavbar />
        <main className="p-4 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Sidebar;