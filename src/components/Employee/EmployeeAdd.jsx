import React, { useState, useEffect } from "react";
// import { httpClient } from "../../config";
import httpClient from "../../Api/axios";
import "../../styles/EmployeeAdd.css";

// Accept onEmployeeAdded as a prop
const EmployeeAdd = ({ isOpen, setIsOpen, onEmployeeAdded }) => {
  const initialState = {
    employeeFirstName: "",
    employeeLastName: "",
    gender: "",
    birthDate: "",
    mobileNo: "",
    emailId: "",
    dateOfJoining: "",
    bankAcNo: "",
    acType: "",
    salaryMode: "",
    panNo: "",
    lAddress: "",
    lPin: "",
    pAddress: "",
    pPin: "",
    departmentId: "",
    Id: "", // Will hold the selected Designation ID (named 'Id' in state)
    empCategoryId: "",
    areaId: "",
    bankId: "",
  };

  const [employee, setEmployee] = useState(initialState);

  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [banks, setBanks] = useState([]);
  const [allowances, setAllowances] = useState([]);
  const [deductions, setDeductions] = useState([]);

  const [selectedAllowances, setSelectedAllowances] = useState([]);
  const [selectedDeductions, setSelectedDeductions] = useState([]);

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const [
          departmentRes,
          designationRes,
          categoryRes,
          areaRes,
          bankRes,
          allowanceRes,
          deductionRes,
        ] = await Promise.all([
          httpClient.get("/Department/getAllDepartments"),
          httpClient.get("/Designation/getAllDesignations"),
          httpClient.get("/EmpCategory/getAllEmpCategories"),
          httpClient.get("/Area/getAllAreas"),
          httpClient.get("/Bank/getAllBanks"),
          httpClient.get("/Allowance/getAllAllowances"),
          httpClient.get("/Deduction/getAllDeductions"),
        ]);

        setDepartments(departmentRes.data || []);
        setDesignations(designationRes.data || []);
        setCategories(categoryRes.data || []);
        setAreas(areaRes.data || []);
        setBanks(bankRes.data || []);
        setAllowances(allowanceRes.data || []);
        setDeductions(deductionRes.data || []);
      } catch (error) {
        console.error("Error fetching dropdown data:", error);
      }
    };

    if (isOpen) {
      fetchDropdownData();
    }
  }, [isOpen]);

  const handleChange = (e) => {
    setEmployee({ ...employee, [e.target.name]: e.target.value });
  };

  const handleAllowanceChange = (id) => {
    setSelectedAllowances((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleDeductionChange = (id) => {
    setSelectedDeductions((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...employee,
        status: "Active",

        department: employee.departmentId ? { departmentId: parseInt(employee.departmentId) } : null,
        designation: employee.Id ? { id: parseInt(employee.Id) } : null,
        empCategory: employee.empCategoryId ? { empCategoryId: parseInt(employee.empCategoryId) } : null,
        area: employee.areaId ? { areaId: parseInt(employee.areaId) } : null,
        bank: employee.bankId ? { bankId: parseInt(employee.bankId) } : null,

        allowances: selectedAllowances.map((id) => ({ allowanceId: id })),
        deductions: selectedDeductions.map((id) => ({ deductionId: id })),
      };

      delete payload.departmentId;
      delete payload.Id;
      delete payload.empCategoryId;
      delete payload.areaId;
      delete payload.bankId;

      console.log("Sending payload:", payload);

      await httpClient.post("/Employee/addEmployee", payload);

      alert("Employee added successfully!");
      setIsOpen(false);
      setEmployee(initialState);
      setSelectedAllowances([]);
      setSelectedDeductions([]);

      // NEW: Call the callback function to notify the parent to refresh
      if (onEmployeeAdded) {
        onEmployeeAdded();
      }

    } catch (error) {
      console.error("Error adding employee:", error.response?.data || error);
      alert("Failed to add employee. Please try again.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-content">
        <h2 className="modal-title">Add Employee</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          {/* Basic Fields */}
          {[
            { label: "First Name", name: "employeeFirstName", type: "text" },
            { label: "Last Name", name: "employeeLastName", type: "text" },
            { label: "Birth Date", name: "birthDate", type: "date" },
            { label: "Mobile No", name: "mobileNo", type: "tel" },
            { label: "Email ID", name: "emailId", type: "email" },
            { label: "Date of Joining", name: "dateOfJoining", type: "date" },
            { label: "Bank A/C No.", name: "bankAcNo", type: "text" },
            { label: "Account Type", name: "acType", type: "text" },
            { label: "Salary Mode", name: "salaryMode", type: "text" },
            { label: "PAN Number", name: "panNo", type: "text" },
            { label: "Local Address", name: "lAddress", type: "text" },
            { label: "Local Pin", name: "lPin", type: "text" },
            { label: "Permanent Address", name: "pAddress", type: "text" },
            { label: "Permanent Pin", name: "pPin", type: "text" },
          ].map((field, index) => (
            <div className="input-container" key={index}>
              <label>{field.label}</label>
              <input
                type={field.type}
                name={field.name}
                value={employee[field.name]}
                onChange={handleChange}
                required
              />
            </div>
          ))}

          {/* Gender Dropdown */}
          <div className="input-container">
            <label>Gender</label>
            <select name="gender" value={employee.gender} onChange={handleChange} required>
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Dynamic Dropdowns */}
          {[
            { label: "Department", name: "departmentId", data: departments, idKey: "departmentId", labelKey: "departmentName" },
            { label: "Designation", name: "Id", data: designations, idKey: "id", labelKey: "designationName" },
            { label: "Employee Category", name: "empCategoryId", data: categories, idKey: "empCategoryId", labelKey: "empCategoryName" },
            { label: "Area", name: "areaId", data: areas, idKey: "areaId", labelKey: "areaName" },
            { label: "Bank", name: "bankId", data: banks, idKey: "bankId", labelKey: "bankName" },
          ].map((dropdown, index) => (
            <div className="input-container" key={index}>
              <label>{dropdown.label}</label>
              <select
                name={dropdown.name}
                value={employee[dropdown.name]}
                onChange={handleChange}
                required
              >
                <option value="">Select {dropdown.label}</option>
                {dropdown.data.map((item) => (
                  <option key={item[dropdown.idKey]} value={item[dropdown.idKey]}>
                    {item[dropdown.labelKey]}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {/* Allowances */}
          <div className="checkbox-container">
            <label>Allowances</label>
            {allowances.map((a) => (
              <div key={a.allowanceId} className="checkbox-item">
                <input
                  type="checkbox"
                  checked={selectedAllowances.includes(a.allowanceId)}
                  onChange={() => handleAllowanceChange(a.allowanceId)}
                />
                <span>{a.allowanceName}</span>
              </div>
            ))}
          </div>

          {/* Deductions */}
          <div className="checkbox-container">
            <label>Deductions</label>
            {deductions.map((d) => (
              <div key={d.deductionId} className="checkbox-item">
                <input
                  type="checkbox"
                  checked={selectedDeductions.includes(d.deductionId)}
                  onChange={() => handleDeductionChange(d.deductionId)}
                />
                <span>{d.deductionName}</span>
              </div>
            ))}
          </div>

          {/* Buttons */}
          <div className="button-group">
            <button type="submit" className="btn btn-success">Add Employee</button>
            <button type="button" className="btn btn-cancel" onClick={() => setIsOpen(false)}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeAdd;