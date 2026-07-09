"use client";
import AdminHeader from "@/components/AdminHeader";
import { useEffect, useState } from "react";
import api from "@/lib/axios";
import ProtectedRoute from "@/components/ProtectedRoute";
import Link from "next/link";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);

  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [designation, setDesignation] = useState("");
  const [routeId, setRouteId] = useState("");
  const [status, setStatus] = useState("ACTIVE");

  const [search, setSearch] = useState("");

  // =========================
  // Fetch Employees
  // =========================

  const fetchEmployees = async () => {
    try {
      const response = await api.get("/employees");

      setEmployees(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // =========================
  // Fetch Routes
  // =========================

  const fetchRoutes = async () => {
    try {
      const response = await api.get("/routes");

      setRoutes(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // =========================
  // Add Employee
  // =========================

  const handleAddEmployee = async () => {
    if (!name || !mobile || !email || !password || !designation || !routeId) {
      alert("Please fill all required fields.");
      return;
    }

    try {
      await api.post("/employees", {
        name,
        mobile,
        email,
        password,
        designation,
        route_id: Number(routeId),
        status,
      });

      alert("Employee Added Successfully");

      setName("");
      setMobile("");
      setEmail("");
      setPassword("");
      setDesignation("");
      setRouteId("");
      setStatus("ACTIVE");

      setSelectedEmployee(null);

      setShowAddEmployeeModal(false);

      fetchEmployees();
    } catch (error) {
      console.error(error);

      alert("Failed To Add Employee");
    }
  };
  // =========================
  // Open Edit Modal
  // =========================

  const openEditModal = (employee: any) => {
    setSelectedEmployee(employee);

    setName(employee.name);
    setMobile(employee.mobile);
    setEmail(employee.email);
    setPassword("");
    setDesignation(employee.designation);
    setRouteId(employee.route_id.toString());
    setStatus(employee.status);

    setShowEditModal(true);
  };

  // =========================
  // Update Employee
  // =========================

  const handleUpdateEmployee = async () => {
    if (!name || !mobile || !email || !designation || !routeId) {
      alert("Please fill all required fields.");

      return;
    }

    try {
      await api.put(
        `/employees/${selectedEmployee.id}`,

        {
          name,
          mobile,
          email,
          password,
          designation,
          route_id: Number(routeId),
          status,
        },
      );

      alert("Employee Updated Successfully");

      setShowEditModal(false);

      setSelectedEmployee(null);

      setName("");
      setMobile("");
      setEmail("");
      setPassword("");
      setDesignation("");
      setRouteId("");
      setStatus("ACTIVE");

      fetchEmployees();
    } catch (error) {
      console.error(error);

      alert("Update Failed");
    }
  };

  // =========================
  // Delete Employee
  // =========================

  const handleDeleteEmployee = async (id: number) => {
    const confirmDelete = confirm(
      "Are you sure you want to delete this employee?",
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/employees/${id}`);

      alert("Employee Deleted Successfully");

      fetchEmployees();
    } catch (error) {
      console.error(error);

      alert("Delete Failed");
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchRoutes();
  }, []);

  return (
    <ProtectedRoute>
    <div className="min-h-screen bg-gray-100 text-gray-900">
      {/* Header */}
      <AdminHeader />

      <main className="max-w-7xl mx-auto px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-bold text-gray-900">
              Employee Management
            </h2>

            <p className="text-gray-600 mt-2">
              Manage employees and assign routes.
            </p>
          </div>

          <button
            onClick={() => {
              setSelectedEmployee(null);

              setName("");
              setMobile("");
              setEmail("");
              setPassword("");
              setDesignation("");
              setRouteId("");
              setStatus("ACTIVE");

              setShowEditModal(false);
              setShowAddEmployeeModal(true);
            }}
            className="bg-blue-800 hover:bg-blue-900 text-white px-6 py-3 rounded-xl font-semibold shadow-md"
          >
            + Add Employee
          </button>
        </div>

        {/* Statistics */}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-3">👨‍💼</div>

            <p className="text-gray-500">Total Employees</p>

            <h2 className="text-3xl font-bold text-blue-800">
              {employees.length}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-3">📍</div>

            <p className="text-gray-500">Assigned Routes</p>

            <h2 className="text-3xl font-bold">
              {[...new Set(employees.map((e: any) => e.route_name))].length}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-3">💼</div>

            <p className="text-gray-500">Sales Executives</p>

            <h2 className="text-3xl font-bold text-green-600">
              {
                employees.filter(
                  (e: any) =>
                    e.designation === "Sales Executive" ||
                    e.designation === "Senior Sales Executive",
                ).length
              }
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="text-4xl mb-3">✅</div>

            <p className="text-gray-500">Active Employees</p>

            <h2 className="text-3xl font-bold">
              {employees.filter((e: any) => e.status === "ACTIVE").length}
            </h2>
          </div>
        </div>

        {/* Search */}

        <div className="bg-white rounded-xl shadow-sm p-5 mb-8">
          <input
            type="text"
            placeholder="🔍 Search Employee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="
                        w-full
                        border
                        border-gray-300
                        rounded-lg
                        px-5
                        py-3
                        text-gray-900
                        focus:outline-none
                        focus:ring-2
                        focus:ring-blue-800
                        "
          />
        </div>

        {/* Employee Cards */}

        <div className="space-y-6">
          {employees

            .filter((employee) =>
              employee.name.toLowerCase().includes(search.toLowerCase()),
            )

            .map((employee) => (
              <div
                key={employee.id}
                className="
                                    bg-white
                                    rounded-2xl
                                    shadow-sm
                                    hover:shadow-lg
                                    hover:-translate-y-1
                                    transition-all
                                    duration-300
                                    border
                                    border-gray-200
                                    p-6
                                    "
              >
                <div className="flex justify-between items-center">
                    <div className="flex items-start gap-4">

                        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-3xl">
                            👤
                        </div>

                        <div>
                        <Link
                            href={`/employees/${employee.id}`}
                            className="text-2xl font-bold text-blue-800 hover:underline"
                        >
                            {employee.name}
                        </Link>
                        <p className="text-sm text-gray-500 mt-1">
                            Employee ID : {employee.id}
                        </p>

                    <p className="text-gray-600 mt-2">📞 {employee.mobile}</p>

                    <p className="text-gray-600 mt-2">📧 {employee.email}</p>

                    <p className="text-gray-600 mt-2">
                      💼 {employee.designation}
                    </p>

                    <p className="text-gray-700">

                        🛣 <span className="font-semibold">
                            Route :
                        </span>

                        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full ml-2 font-semibold">

                            {employee.route_name || "Not Assigned"}

                        </span>

                    </p>

                    <div className="mt-4">
                        <span
                            className={
                                employee.status === "ACTIVE"
                                    ? "bg-green-100 text-green-700 px-4 py-2 rounded-full font-semibold"
                                    : "bg-red-100 text-red-700 px-4 py-2 rounded-full font-semibold"
                            }
                        >
                        <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                employee.status === "ACTIVE"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-700"
                            }`}
                        >
                            {employee.status === "ACTIVE" ? "🟢 ACTIVE" : "🔴 INACTIVE"}
                        </span>
                        </span>
                    </div>
                    </div>                   
                  </div>
                  <div className="flex flex-col gap-3">
                    <Link
                        href={`/employees/${employee.id}`}
                        className="
                            bg-green-600
                            hover:bg-green-700
                            text-white
                            px-5
                            py-3
                            rounded-lg
                            text-center
                            font-medium
                        "
                    >
                        👁 View Profile
                    </Link>
                    <button
                      onClick={() => openEditModal(employee)}
                      className="
                                            bg-blue-800
                                            hover:bg-blue-900
                                            text-white
                                            px-5
                                            py-3
                                            rounded-lg
                                            "
                    >
                      ✏ Edit Employee
                    </button>

                    <button
                      onClick={() => handleDeleteEmployee(employee.id)}
                      className="
                                            bg-red-600
                                            hover:bg-red-700
                                            text-white
                                            px-5
                                            py-3
                                            rounded-lg
                                            "
                    >
                      🗑 Delete Employee
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
        {(showAddEmployeeModal || showEditModal) && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
            <div className="bg-white rounded-2xl shadow-xl w-[550px] p-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                {showEditModal ? "Edit Employee" : "Add Employee"}
              </h2>

              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Employee Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                />

                <input
                  type="text"
                  placeholder="Mobile Number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                />

                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                />

                <input
                  type="password"
                  placeholder={
                      showEditModal
                          ? "Leave blank to keep current password"
                          : "Password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                />

                <input
                  type="text"
                  placeholder="Designation"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                />

                <select
                  value={routeId}
                  onChange={(e) => setRouteId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                >
                  <option value="">Select Route</option>

                  {routes.map((route) => (
                    <option key={route.id} value={route.id}>
                      {route.route_name}
                    </option>
                  ))}
                </select>

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3"
                >
                  <option value="ACTIVE">ACTIVE</option>

                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>

              <div className="flex justify-end gap-4 mt-8">
                <button
                    onClick={() => {
                    setShowAddEmployeeModal(false);
                    setShowEditModal(false);

                    setSelectedEmployee(null);

                    setName("");
                    setMobile("");
                    setEmail("");
                    setPassword("");
                    setDesignation("");
                    setRouteId("");
                    setStatus("ACTIVE");
                  }}
                  className="px-6 py-3 rounded-lg bg-gray-300"
                >
                  Cancel
                </button>

                <button
                  onClick={
                    showEditModal ? handleUpdateEmployee : handleAddEmployee
                  }
                  className="px-6 py-3 bg-blue-800 hover:bg-blue-900 text-white rounded-lg"
                >
                  {showEditModal ? "Update Employee" : "Save Employee"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
    </ProtectedRoute>
  );
}
